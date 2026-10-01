import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createBarcodeScan } from '@dataconnect/generated'
import { dataConnect } from '@/firebase/firebase'
import {
  formatBarcodeScanRecord,
  saveBarcodeScan,
  buildTraceabilityChain,
  formatAuditLogRecord,
} from './barcodeService'

// Stand-in for the generated Data Connect SDK, so no test talks to a real database.
vi.mock('@dataconnect/generated', () => ({ createBarcodeScan: vi.fn() }))

const NOW = new Date('2026-09-23T10:00:00.000Z')

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('formatBarcodeScanRecord', () => {
  const fullScan = {
    rawBarcode: '010061414100003210BATCH12321SERIAL99917251231',
    gtin: '00614141000032',
    batchNumber: 'BATCH123',
    serialNumber: 'SERIAL999',
    lotNumber: 'LOT456',
    batchId: 'uuid-batch-1',
    userId: 'user-123',
    scanner: 'CAMERA',
    deviceName: 'Mobile Handheld',
    successful: true,
    scannedAt: '2025-01-15T10:00:00Z',
  }

  it('formats a full scan record', () => {
    expect(formatBarcodeScanRecord(fullScan)).toEqual({
      ...fullScan,
      scannedAt: '2025-01-15T10:00:00.000Z',
    })
  })

  it('trims whitespace from the barcode and codes', () => {
    const record = formatBarcodeScanRecord({
      rawBarcode: '  0100614141000032 ',
      gtin: ' 00614141000032 ',
      batchNumber: ' B1 ',
      serialNumber: ' S1 ',
      lotNumber: ' L1 ',
    })
    expect(record).toMatchObject({
      rawBarcode: '0100614141000032',
      gtin: '00614141000032',
      batchNumber: 'B1',
      serialNumber: 'S1',
      lotNumber: 'L1',
    })
  })

  it('fills in defaults for everything optional', () => {
    expect(formatBarcodeScanRecord({ rawBarcode: 'ABC' })).toEqual({
      rawBarcode: 'ABC',
      gtin: null,
      batchNumber: null,
      serialNumber: null,
      lotNumber: null,
      batchId: null,
      userId: null,
      scanner: 'CAMERA',
      deviceName: 'UNKNOWN',
      successful: true,
      scannedAt: NOW.toISOString(),
    })
  })

  it('only marks a scan unsuccessful when successful is explicitly false', () => {
    expect(formatBarcodeScanRecord({ rawBarcode: 'ABC', successful: false }).successful).toBe(false)
    expect(formatBarcodeScanRecord({ rawBarcode: 'ABC', successful: undefined }).successful).toBe(true)
  })

  it('converts numeric codes to strings', () => {
    expect(formatBarcodeScanRecord({ rawBarcode: 12345, gtin: 614141 })).toMatchObject({
      rawBarcode: '12345',
      gtin: '614141',
    })
  })

  it.each([
    ['no input', undefined],
    ['an empty object', {}],
    ['an empty barcode', { rawBarcode: '' }],
    ['a whitespace-only barcode', { rawBarcode: '   ' }],
  ])('throws for %s', (_label, input) => {
    expect(() => formatBarcodeScanRecord(input)).toThrow('rawBarcode is required')
  })

  it('throws a clear error for an invalid scannedAt', () => {
    expect(() => formatBarcodeScanRecord({ rawBarcode: 'ABC', scannedAt: 'not a date' })).toThrow('scannedAt')
  })
})

describe('saveBarcodeScan', () => {
  beforeEach(() => {
    vi.mocked(createBarcodeScan).mockReset()
    vi.mocked(createBarcodeScan).mockResolvedValue({ data: { barcodeScan_insert: { id: 'scan-1' } } })
  })

  it('saves the cleaned-up scan through CreateBarcodeScan', async () => {
    await saveBarcodeScan({
      rawBarcode: ' 0100614141000032 ',
      gtin: ' 00614141000032 ',
      batchNumber: 'B1',
      serialNumber: 'S1',
      lotNumber: 'L1',
      batchId: 'batch-1',
      scanner: 'BROWSER_CAMERA',
      deviceName: 'Chrome',
      successful: true,
    })

    expect(createBarcodeScan).toHaveBeenCalledTimes(1)
    expect(createBarcodeScan).toHaveBeenCalledWith(dataConnect, {
      rawBarcode: '0100614141000032',
      gtin: '00614141000032',
      batchNumber: 'B1',
      serialNumber: 'S1',
      lotNumber: 'L1',
      batchId: 'batch-1',
      scanner: 'BROWSER_CAMERA',
      deviceName: 'Chrome',
      successful: true,
    })
  })

  it('does not send userId or scannedAt, because the server sets them', async () => {
    await saveBarcodeScan({ rawBarcode: 'ABC', userId: 'someone-else', scannedAt: '2025-01-01T00:00:00Z' })

    const [, vars] = vi.mocked(createBarcodeScan).mock.calls[0]
    expect(vars).not.toHaveProperty('userId')
    expect(vars).not.toHaveProperty('scannedAt')
  })

  it('resolves to the formatted scan record', async () => {
    await expect(saveBarcodeScan({ rawBarcode: ' ABC ' })).resolves.toMatchObject({ rawBarcode: 'ABC' })
  })

  it('rejects without touching the database when the barcode is missing', async () => {
    await expect(saveBarcodeScan({})).rejects.toThrow('rawBarcode is required')
    expect(createBarcodeScan).not.toHaveBeenCalled()
  })

  it('rejects when the database call fails, so callers do not report a false success', async () => {
    vi.mocked(createBarcodeScan).mockRejectedValueOnce(new Error('permission denied'))
    await expect(saveBarcodeScan({ rawBarcode: 'ABC' })).rejects.toThrow('permission denied')
  })
})

describe('buildTraceabilityChain', () => {
  const hospital = { id: 'hosp-1', name: 'General Hospital', customerCode: 'GH001' }

  function makeBatch(overrides = {}) {
    return {
      id: 'batch-1',
      batchNumber: 'BATCH-001',
      lotNumber: 'LOT-001',
      serialNumber: 'SN-001',
      product: { id: 'p1', name: 'Surgical Gloves' },
      supplier: { id: 's1', name: 'MedSupply Co' },
      stockMovements: [],
      ...overrides,
    }
  }

  function makeMovement(overrides = {}) {
    return {
      id: 'move-1',
      movementType: 'SHIPMENT',
      quantity: 50,
      createdAt: '2025-01-10T08:00:00Z',
      order: {
        id: 'order-1',
        orderNumber: 'ORD-2025-001',
        status: 'SHIPPED',
        createdAt: '2025-01-09T10:00:00Z',
        hospital,
        shipments: [
          {
            id: 'ship-1',
            shipmentNumber: 'SHIP-2025-001',
            carrier: 'DHL',
            trackingNumber: 'TRK12345',
            status: 'IN_TRANSIT',
            hospital,
          },
        ],
      },
      ...overrides,
    }
  }

  it('builds the full chain: batch -> movement -> order -> shipment -> hospital', () => {
    const chain = buildTraceabilityChain(makeBatch({ stockMovements: [makeMovement()] }))

    expect(chain).toEqual([
      {
        batchId: 'batch-1',
        batchNumber: 'BATCH-001',
        lotNumber: 'LOT-001',
        serialNumber: 'SN-001',
        product: { id: 'p1', name: 'Surgical Gloves' },
        supplier: { id: 's1', name: 'MedSupply Co' },
        movement: { id: 'move-1', type: 'SHIPMENT', quantity: 50, createdAt: '2025-01-10T08:00:00Z' },
        order: { id: 'order-1', orderNumber: 'ORD-2025-001', status: 'SHIPPED', createdAt: '2025-01-09T10:00:00Z' },
        shipments: [
          { id: 'ship-1', shipmentNumber: 'SHIP-2025-001', carrier: 'DHL', trackingNumber: 'TRK12345', status: 'IN_TRANSIT' },
        ],
        hospital: { id: 'hosp-1', name: 'General Hospital', customerCode: 'GH001' },
      },
    ])
  })

  it('returns one entry per movement', () => {
    const batch = makeBatch({ stockMovements: [makeMovement({ id: 'm1' }), makeMovement({ id: 'm2' })] })
    expect(buildTraceabilityChain(batch).map((entry) => entry.movement.id)).toEqual(['m1', 'm2'])
  })

  it.each([null, undefined])('returns [] for a %s batch', (batch) => {
    expect(buildTraceabilityChain(batch)).toEqual([])
  })

  it('returns [] for a batch with no movements', () => {
    expect(buildTraceabilityChain(makeBatch({ stockMovements: undefined }))).toEqual([])
  })

  it('accepts Data Connect relation field names (stockMovements_on_batch, shipments_on_order)', () => {
    const movement = makeMovement()
    movement.order.shipments_on_order = movement.order.shipments
    delete movement.order.shipments
    const batch = makeBatch({ stockMovements: undefined, stockMovements_on_batch: [movement] })

    const [entry] = buildTraceabilityChain(batch)
    expect(entry.movement.id).toBe('move-1')
    expect(entry.shipments).toHaveLength(1)
  })

  it("prefers the first shipment's hospital over the order's", () => {
    const movement = makeMovement()
    movement.order.hospital = { id: 'order-hosp', name: 'Order Hospital' }
    movement.order.shipments[0].hospital = { id: 'ship-hosp', name: 'Shipment Hospital' }

    expect(buildTraceabilityChain(makeBatch({ stockMovements: [movement] }))[0].hospital.id).toBe('ship-hosp')
  })

  it("falls back to the order's hospital when there are no shipments", () => {
    const movement = makeMovement()
    movement.order.shipments = []

    const [entry] = buildTraceabilityChain(makeBatch({ stockMovements: [movement] }))
    expect(entry.shipments).toEqual([])
    expect(entry.hospital.id).toBe('hosp-1')
  })

  it("falls back to the order's hospital when the shipment has none", () => {
    const movement = makeMovement()
    delete movement.order.shipments[0].hospital

    expect(buildTraceabilityChain(makeBatch({ stockMovements: [movement] }))[0].hospital.id).toBe('hosp-1')
  })

  it('handles a movement with no order, e.g. stock intake', () => {
    const [entry] = buildTraceabilityChain(makeBatch({ stockMovements: [makeMovement({ movementType: 'INTAKE', order: null })] }))
    expect(entry).toMatchObject({ order: null, shipments: [], hospital: null })
    expect(entry.movement.type).toBe('INTAKE')
  })

  it('uses null for a missing product or supplier', () => {
    const [entry] = buildTraceabilityChain(makeBatch({ product: undefined, supplier: undefined, stockMovements: [makeMovement()] }))
    expect(entry.product).toBeNull()
    expect(entry.supplier).toBeNull()
  })
})

describe('formatAuditLogRecord', () => {
  it('formats an audit record, turning object details into JSON', () => {
    const record = formatAuditLogRecord({
      userId: 'user-1',
      entity: 'INVENTORY',
      entityId: 'batch-1',
      action: 'SCAN_MUTATE_INVENTORY',
      details: { scanGtin: '00614141000032', deltaQuantity: -5 },
    })

    expect(record).toEqual({
      userId: 'user-1',
      entity: 'INVENTORY',
      entityId: 'batch-1',
      action: 'SCAN_MUTATE_INVENTORY',
      details: expect.any(String),
      createdAt: NOW.toISOString(),
    })
    expect(JSON.parse(record.details)).toEqual({ scanGtin: '00614141000032', deltaQuantity: -5 })
  })

  it('fills in defaults', () => {
    expect(formatAuditLogRecord({ action: 'VIEW' })).toEqual({
      userId: null,
      entity: 'INVENTORY',
      entityId: null,
      action: 'VIEW',
      details: null,
      createdAt: NOW.toISOString(),
    })
  })

  it('keeps string details as they are', () => {
    expect(formatAuditLogRecord({ action: 'NOTE', details: 'manual recount' }).details).toBe('manual recount')
  })

  it('uses null for null details', () => {
    expect(formatAuditLogRecord({ action: 'NOTE', details: null }).details).toBeNull()
  })

  it('throws when the action is missing', () => {
    expect(() => formatAuditLogRecord({ userId: 'user-1' })).toThrow('requires an action name')
  })

  it('throws the same clear error when called with no arguments', () => {
    expect(() => formatAuditLogRecord()).toThrow('requires an action name')
  })
})
