import { createBarcodeScan } from '@dataconnect/generated';
import { dataConnect } from '../firebase/firebase';

export function formatBarcodeScanRecord(scanData = {}) {
  // Check after trimming, so a whitespace-only barcode is rejected too.
  const rawBarcode = String(scanData.rawBarcode ?? '').trim();
  if (!rawBarcode) {
    throw new Error('rawBarcode is required for persisting a barcode scan record.');
  }

  let scannedAt = new Date().toISOString();
  if (scanData.scannedAt) {
    const date = new Date(scanData.scannedAt);
    if (Number.isNaN(date.getTime())) {
      throw new Error(`scannedAt is not a valid date: ${scanData.scannedAt}`);
    }
    scannedAt = date.toISOString();
  }

  return {
    rawBarcode,
    gtin: scanData.gtin ? String(scanData.gtin).trim() : null,
    batchNumber: scanData.batchNumber ? String(scanData.batchNumber).trim() : null,
    serialNumber: scanData.serialNumber ? String(scanData.serialNumber).trim() : null,
    lotNumber: scanData.lotNumber ? String(scanData.lotNumber).trim() : null,
    batchId: scanData.batchId || null,
    userId: scanData.userId || null,
    scanner: scanData.scanner || 'CAMERA',
    deviceName: scanData.deviceName || 'UNKNOWN',
    successful: scanData.successful !== false,
    scannedAt,
  };
}
export async function saveBarcodeScan(scanData) {
  const record = formatBarcodeScanRecord(scanData);

  // The server fills in userId (from the signed-in user) and scannedAt itself.
  const { userId, scannedAt, ...vars } = record;
  await createBarcodeScan(dataConnect, vars);

  return record;
}

export function buildTraceabilityChain(batch) {
  if (!batch) return [];

  const movements = batch.stockMovements || batch.stockMovements_on_batch || [];

  return movements.map((movement) => {
    const order = movement.order || null;
    const shipments = order ? (order.shipments || order.shipments_on_order || []) : [];

    // Explicit foreign key linking to Hospital via Shipment or Order
    const hospital = (shipments.length > 0 && shipments[0].hospital)
      ? shipments[0].hospital
      : (order ? order.hospital : null);

    return {
      batchId: batch.id,
      batchNumber: batch.batchNumber,
      lotNumber: batch.lotNumber,
      serialNumber: batch.serialNumber,
      product: batch.product || null,
      supplier: batch.supplier || null,
      movement: {
        id: movement.id,
        type: movement.movementType,
        quantity: movement.quantity,
        createdAt: movement.createdAt,
      },
      order: order ? {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        createdAt: order.createdAt,
      } : null,
      shipments: shipments.map((s) => ({
        id: s.id,
        shipmentNumber: s.shipmentNumber,
        carrier: s.carrier,
        trackingNumber: s.trackingNumber,
        status: s.status,
      })),
      hospital: hospital ? {
        id: hospital.id,
        name: hospital.name,
        customerCode: hospital.customerCode,
      } : null,
    };
  });
}

export function formatAuditLogRecord({
  userId = null,
  entity = 'INVENTORY',
  entityId = null,
  action,
  details = null,
} = {}) {
  if (!action) {
    throw new Error('Audit log record requires an action name.');
  }

  const detailsString = typeof details === 'object' && details !== null
    ? JSON.stringify(details)
    : (details ? String(details) : null);

  return {
    userId,
    entity,
    entityId,
    action,
    details: detailsString,
    createdAt: new Date().toISOString(),
  };
}

// formatInventoryMutationAuditLog lives in stockService.js.