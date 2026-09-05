
export const BLOCKED_BATCH_STATUSES = [
  'EXPIRED',
  'RECALLED',
  'DISPATCHED',
  'ORDER',
  'IN_TRANSIT',
  'DELIVERED',
  'RESERVED',
];

export function isBatchUsable(batch, referenceDate = new Date()) {
  if (!batch) return false;

  const status = String(batch.status || '').toUpperCase();
  if (status && status !== 'AVAILABLE') {
    return false;
  }

  if (batch.expiryDate) {
    const expiry = new Date(batch.expiryDate);
    const ref = new Date(referenceDate);
    ref.setHours(0, 0, 0, 0);
    expiry.setHours(23, 59, 59, 999);

    if (expiry < ref) {
      return false; // Expired
    }
  }

  return true;
}

export function filterUsableBatches(batches = [], referenceDate) {
  if (!Array.isArray(batches)) return [];
  return batches.filter(batch => isBatchUsable(batch, referenceDate));
}


export function calculateUsableStock(items = []) {
  if (!Array.isArray(items)) return 0;

  return items.reduce((total, item) => {
    const batch = item.batch || item;
    if (!isBatchUsable(batch)) {
      return total;
    }

    const quantity = item.quantity ?? batch.quantityReceived ?? 0;
    return total + (quantity > 0 ? quantity : 0);
  }, 0);
}

export function allocateStock(batches = [], requestedQuantity = 0) {
  if (requestedQuantity <= 0) {
    return { allocations: [], allocatedTotal: 0, remainingUnfulfilled: 0, isSufficient: true };
  }

  const usable = filterUsableBatches(batches);

  const sorted = [...usable].sort((a, b) => {
    if (!a.expiryDate) return 1;
    if (!b.expiryDate) return -1;
    return new Date(a.expiryDate) - new Date(b.expiryDate);
  });

  const allocations = [];
  let remaining = requestedQuantity;

  for (const batch of sorted) {
    if (remaining <= 0) break;

    const batchQty = Array.isArray(batch.inventory)
      ? batch.inventory.reduce((sum, inv) => sum + (inv.quantity || 0), 0)
      : (batch.quantityReceived || 0);

    if (batchQty <= 0) continue;

    const allocQty = Math.min(batchQty, remaining);
    allocations.push({
      batchId: batch.id,
      batchNumber: batch.batchNumber,
      quantity: allocQty,
      expiryDate: batch.expiryDate,
    });

    remaining -= allocQty;
  }

  const allocatedTotal = requestedQuantity - remaining;

  return {
    allocations,
    allocatedTotal,
    remainingUnfulfilled: remaining,
    isSufficient: remaining === 0,
  };
}

export const BLOCKED_BATCH_STATUSES = [
  'EXPIRED',
  'RECALLED',
  'DISPATCHED',
  'ORDER',
  'IN_TRANSIT',
  'DELIVERED',
  'RESERVED',
];

export function isBatchUsable(batch, referenceDate = new Date()) {
  if (!batch) return false;

  const status = String(batch.status || '').toUpperCase();
  if (status && status !== 'AVAILABLE') {
    return false;
  }

  if (batch.expiryDate) {
    const expiry = new Date(batch.expiryDate);
    const ref = new Date(referenceDate);
    ref.setHours(0, 0, 0, 0);
    expiry.setHours(23, 59, 59, 999);

    if (expiry < ref) {
      return false; // Expired
    }
  }

  return true;
}

export function filterUsableBatches(batches = [], referenceDate) {
  if (!Array.isArray(batches)) return [];
  return batches.filter(batch => isBatchUsable(batch, referenceDate));
}


export function calculateUsableStock(items = []) {
  if (!Array.isArray(items)) return 0;

  return items.reduce((total, item) => {
    const batch = item.batch || item;
    if (!isBatchUsable(batch)) {
      return total;
    }

    const quantity = item.quantity ?? batch.quantityReceived ?? 0;
    return total + (quantity > 0 ? quantity : 0);
  }, 0);
}

export function allocateStock(batches = [], requestedQuantity = 0) {
  if (requestedQuantity <= 0) {
    return { allocations: [], allocatedTotal: 0, remainingUnfulfilled: 0, isSufficient: true };
  }

  const usable = filterUsableBatches(batches);

  const sorted = [...usable].sort((a, b) => {
    if (!a.expiryDate) return 1;
    if (!b.expiryDate) return -1;
    return new Date(a.expiryDate) - new Date(b.expiryDate);
  });

  const allocations = [];
  let remaining = requestedQuantity;

  for (const batch of sorted) {
    if (remaining <= 0) break;

    const batchQty = Array.isArray(batch.inventory)
      ? batch.inventory.reduce((sum, inv) => sum + (inv.quantity || 0), 0)
      : (batch.quantityReceived || 0);

    if (batchQty <= 0) continue;

    const allocQty = Math.min(batchQty, remaining);
    allocations.push({
      batchId: batch.id,
      batchNumber: batch.batchNumber,
      quantity: allocQty,
      expiryDate: batch.expiryDate,
    });

    remaining -= allocQty;
  }

  const allocatedTotal = requestedQuantity - remaining;

  return {
    allocations,
    allocatedTotal,
    remainingUnfulfilled: remaining,
    isSufficient: remaining === 0,
  };
}

/**
 * Validates whether all requested order items can be satisfied by current batch inventory.
 * Returns { valid: boolean, errors: Array<{ itemId, batchId, requested, available, reason }> }
 */
export function validateOrderStock(orderItems = [], products = []) {
  const errors = [];

  const inventoryBatchMap = new Map();
  for (const product of products || []) {
    for (const batch of product.productBatches || []) {
      const totalAvailable = (batch.inventory || []).reduce(
        (sum, inv) => sum + (inv.quantity || 0),
        0
      );
      inventoryBatchMap.set(batch.id, {
        batch,
        product,
        totalAvailable,
      });
    }
  }

  for (const item of orderItems) {
    if (!item.itemId) continue;
    const batchInfo = inventoryBatchMap.get(item.itemId);

    if (!batchInfo) {
      errors.push({
        itemId: item.itemId,
        requested: item.quantity,
        available: 0,
        reason: 'Selected batch or product is not available in inventory.',
      });
      continue;
    }

    if (!isBatchUsable(batchInfo.batch)) {
      errors.push({
        itemId: item.itemId,
        batchId: item.itemId,
        productName: batchInfo.product.name,
        requested: item.quantity,
        available: batchInfo.totalAvailable,
        reason: `Batch ${batchInfo.batch.batchNumber || ''} is not in usable status (${batchInfo.batch.status}).`,
      });
      continue;
    }

    if (batchInfo.totalAvailable < item.quantity) {
      errors.push({
        itemId: item.itemId,
        batchId: item.itemId,
        productName: batchInfo.product.name,
        requested: item.quantity,
        available: batchInfo.totalAvailable,
        reason: `Insufficient stock for ${batchInfo.product.name} (Batch: ${batchInfo.batch.batchNumber}). Requested: ${item.quantity}, Available: ${batchInfo.totalAvailable}.`,
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
