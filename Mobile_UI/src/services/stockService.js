export const BLOCKED_BATCH_STATUSES = [
  'EXPIRED',
  'RECALLED',
  'DISPATCHED',
  'ORDER',
  'IN_TRANSIT',
  'DELIVERED',
  'RESERVED',
];

// Date-only strings are read as a local date, as new Date("2026-09-23") is UTC midnight, the day before in timezones behind UTC
function parseDate(value) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  return new Date(value);
}

// What is left of a batch: its inventory rows if loaded, otherwise what was received
function getBatchQuantity(batch) {
  return Array.isArray(batch.inventory)
    ? batch.inventory.reduce((sum, inv) => sum + (inv.quantity || 0), 0)
    : (batch.quantityReceived || 0);
}

export function isBatchUsable(batch, referenceDate = new Date()) {
  if (!batch) return false;

  const status = String(batch.status || '').toUpperCase();
  if (status && status !== 'AVAILABLE') {
    return false;
  }

  if (batch.expiryDate) {
    const expiry = parseDate(batch.expiryDate);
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

    // A row's own quantity wins, otherwise what is left of the batch rather than what was received
    const quantity = item.quantity ?? getBatchQuantity(batch);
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

    const batchQty = getBatchQuantity(batch);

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

// Lines for the same batch are one order item, so their quantities are added together
// Returns new line objects in the order each batch was first added, without changing the originals
export function combineOrderLines(orderItems = []) {
  const combined = new Map();
  for (const item of orderItems) {
    const existing = combined.get(item.itemId);
    combined.set(
      item.itemId,
      existing ? { ...existing, quantity: existing.quantity + item.quantity } : { ...item }
    );
  }
  return [...combined.values()];
}

/**
 * Validates whether all requested order items can be satisfied by current batch inventory.
 * Lines for the same batch are checked as one combined quantity (see combineOrderLines).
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

  for (const item of combineOrderLines(orderItems)) {
    if (!item.itemId) continue;

    // Written as !(> 0) so undefined and NaN are rejected too, as undefined <= 0 is false
    if (!(item.quantity > 0)) {
      errors.push({
        itemId: item.itemId,
        requested: item.quantity,
        available: 0,
        reason: 'Requested quantity must be greater than 0.',
      });
      continue;
    }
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
        reason: `Insufficient stock: ${batchInfo.product.name} (batch ${batchInfo.batch.batchNumber}) has ${batchInfo.totalAvailable} available, but this order requires ${item.quantity}.`,
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
export function formatInventoryMutationAuditLog({
  batchId,
  userId = null,
  action = 'SCAN_MUTATE_INVENTORY',
  quantityChange = 0,
  movementType = 'ADJUSTMENT',
  additionalDetails = {},
}) {
  return {
    userId,
    entity: 'INVENTORY',
    entityId: batchId || null,
    action,
    details: JSON.stringify({
      quantityChange,
      movementType,
      timestamp: new Date().toISOString(),
      ...additionalDetails,
    }),
    createdAt: new Date().toISOString(),
  };
}
