import { describe, it, expect } from 'vitest';
import {
  formatBarcodeScanRecord,
  buildTraceabilityChain,
  formatAuditLogRecord,
} // @ts-ignore 
from '../../../../Web_UI/src/services/barcodeService.js';
// @ts-ignore
import { formatInventoryMutationAuditLog } from '../../../../Web_UI/src/services/stockService.js';
describe('Barcode & Traceability Services', () => {
  describe('formatBarcodeScanRecord', () => {
    it('formats barcode scan record correctly with GTIN, batch, serial, lot and timestamp', () => {
      const scanData = {
        rawBarcode: '010061414100003210BATCH12321SERIAL99917251231',
        gtin: '00614141000032',
        batchNumber: 'BATCH123',
        serialNumber: 'SERIAL999',
        lotNumber: 'LOT456',
        batchId: 'uuid-batch-1',
        userId: 'user-123',
        scanner: 'CAMERA',
        deviceName: 'Mobile Handheld',
        scannedAt: '2025-01-15T10:00:00Z',
      };

      const record = formatBarcodeScanRecord(scanData);

      expect(record.rawBarcode).toBe('010061414100003210BATCH12321SERIAL99917251231');
      expect(record.gtin).toBe('00614141000032');
      expect(record.batchNumber).toBe('BATCH123');
      expect(record.serialNumber).toBe('SERIAL999');
      expect(record.lotNumber).toBe('LOT456');
      expect(record.batchId).toBe('uuid-batch-1');
      expect(record.userId).toBe('user-123');
      expect(record.successful).toBe(true);
      expect(record.scannedAt).toBe('2025-01-15T10:00:00.000Z');
    });

    it('throws an error if rawBarcode is missing', () => {
      expect(() => formatBarcodeScanRecord({})).toThrow('rawBarcode is required');
    });
  });

  describe('buildTraceabilityChain', () => {
    it('builds explicit chain Batch -> Movement -> Order -> Shipment -> Hospital', () => {
      const mockBatch = {
        id: 'batch-uuid-1',
        batchNumber: 'BATCH-001',
        lotNumber: 'LOT-001',
        serialNumber: 'SN-001',
        product: { id: 'p1', name: 'Surgical Gloves' },
        supplier: { id: 's1', name: 'MedSupply Co' },
        stockMovements: [
          {
            id: 'movement-uuid-1',
            movementType: 'SHIPMENT',
            quantity: 50,
            createdAt: '2025-01-10T08:00:00Z',
            order: {
              id: 'order-uuid-1',
              orderNumber: 'ORD-2025-001',
              status: 'SHIPPED',
              createdAt: '2025-01-09T10:00:00Z',
              hospital: {
                id: 'hosp-uuid-1',
                name: 'General Hospital',
                customerCode: 'GH001',
              },
              shipments: [
                {
                  id: 'shipment-uuid-1',
                  shipmentNumber: 'SHIP-2025-001',
                  carrier: 'DHL',
                  trackingNumber: 'TRK12345',
                  status: 'IN_TRANSIT',
                  hospital: {
                    id: 'hosp-uuid-1',
                    name: 'General Hospital',
                  },
                },
              ],
            },
          },
        ],
      };

      const chain = buildTraceabilityChain(mockBatch);

      expect(chain).toHaveLength(1);
      expect(chain[0].batchId).toBe('batch-uuid-1');
      expect(chain[0].batchNumber).toBe('BATCH-001');
      expect(chain[0].movement.id).toBe('movement-uuid-1');
      expect(chain[0].order.orderNumber).toBe('ORD-2025-001');
      expect(chain[0].shipments[0].shipmentNumber).toBe('SHIP-2025-001');
      expect(chain[0].hospital.name).toBe('General Hospital');
    });

    it('returns empty array for empty or null batch', () => {
      expect(buildTraceabilityChain(null)).toEqual([]);
    });
  });

  describe('formatAuditLogRecord & formatInventoryMutationAuditLog', () => {
    it('formats audit log record when a scan mutates inventory state', () => {
      const audit = formatAuditLogRecord({
        userId: 'user-1',
        entity: 'INVENTORY',
        entityId: 'batch-1',
        action: 'SCAN_MUTATE_INVENTORY',
        details: { scanGtin: '00614141000032', deltaQuantity: -5 },
      });

      expect(audit.entity).toBe('INVENTORY');
      expect(audit.action).toBe('SCAN_MUTATE_INVENTORY');
      expect(JSON.parse(audit.details)).toEqual({
        scanGtin: '00614141000032',
        deltaQuantity: -5,
      });
    });

    it('formats inventory mutation audit log correctly', () => {
      const inventoryAudit = formatInventoryMutationAuditLog({
        batchId: 'batch-123',
        userId: 'user-456',
        action: 'SCAN_MUTATE_INVENTORY',
        quantityChange: -10,
        movementType: 'SHIPMENT',
      });

      expect(inventoryAudit.entity).toBe('INVENTORY');
      expect(inventoryAudit.entityId).toBe('batch-123');
      const details = JSON.parse(inventoryAudit.details);
      expect(details.quantityChange).toBe(-10);
      expect(details.movementType).toBe('SHIPMENT');
    });
  });
});
