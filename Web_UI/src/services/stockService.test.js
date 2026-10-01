import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  isBatchUsable,
  filterUsableBatches,
  calculateUsableStock,
  allocateStock,
  combineOrderLines,
  validateOrderStock,
  formatInventoryMutationAuditLog,
} from './stockService'

// "Today" for every test: 23 Sep 2026, noon local time. calculateUsableStock and
// allocateStock always use new Date(), so the clock has to be frozen.
const TODAY = () => new Date(2026, 8, 23, 12, 0)

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(TODAY())
})

afterEach(() => {
  vi.useRealTimers()
})

// ProductBatch.expiryDate is a GraphQL Date, so the app receives date-only strings.
function makeBatch(overrides = {}) {
  return {
    id: 'b1',
    batchNumber: 'B-001',
    status: 'AVAILABLE',
    expiryDate: '2027-01-01',
    quantityReceived: 10,
    ...overrides,
  }
}

describe('isBatchUsable', () => {
  it('is usable when AVAILABLE and not expired', () => {
    expect(isBatchUsable(makeBatch())).toBe(true)
  })

  it('accepts a lowercase status', () => {
    expect(isBatchUsable(makeBatch({ status: 'available' }))).toBe(true)
  })

  it.each(['RESERVED', 'DISPATCHED', 'EXPIRED', 'RECALLED'])('is not usable when status is %s', (status) => {
    expect(isBatchUsable(makeBatch({ status }))).toBe(false)
  })

  it('is not usable for an unknown status', () => {
    expect(isBatchUsable(makeBatch({ status: 'AVIALABLE' }))).toBe(false)
  })

  it.each([null, undefined])('is not usable when the batch is %s', (batch) => {
    expect(isBatchUsable(batch)).toBe(false)
  })

  it('is not usable when it expired yesterday', () => {
    expect(isBatchUsable(makeBatch({ expiryDate: '2026-09-22' }))).toBe(false)
  })

  it('is still usable on its expiry date', () => {
    expect(isBatchUsable(makeBatch({ expiryDate: '2026-09-23' }))).toBe(true)
  })

  it('is usable when it expires tomorrow', () => {
    expect(isBatchUsable(makeBatch({ expiryDate: '2026-09-24' }))).toBe(true)
  })

  it('is usable when there is no expiry date', () => {
    expect(isBatchUsable(makeBatch({ expiryDate: null }))).toBe(true)
  })

  it('checks expiry against a given reference date', () => {
    const batch = makeBatch({ expiryDate: '2026-10-01' })
    expect(isBatchUsable(batch, new Date(2026, 9, 1, 9, 0))).toBe(true)
    expect(isBatchUsable(batch, new Date(2026, 9, 2, 9, 0))).toBe(false)
  })

  describe('in a timezone behind UTC', () => {
    const originalTz = process.env.TZ

    beforeEach(() => {
      process.env.TZ = 'America/New_York'
      vi.setSystemTime(TODAY())
    })

    afterEach(() => {
      // Assigning undefined would store the string "undefined", so delete instead.
      if (originalTz === undefined) delete process.env.TZ
      else process.env.TZ = originalTz
    })

    it('is still usable on its expiry date', () => {
      expect(isBatchUsable(makeBatch({ expiryDate: '2026-09-23' }))).toBe(true)
    })
  })
})

describe('filterUsableBatches', () => {
  it('keeps only usable batches', () => {
    const good = makeBatch({ id: 'good' })
    const recalled = makeBatch({ id: 'recalled', status: 'RECALLED' })
    const expired = makeBatch({ id: 'expired', expiryDate: '2026-01-01' })
    expect(filterUsableBatches([good, recalled, expired])).toEqual([good])
  })

  it.each([undefined, null, 'not an array'])('returns [] for %s', (value) => {
    expect(filterUsableBatches(value)).toEqual([])
  })
})

describe('calculateUsableStock', () => {
  it('adds up quantityReceived across usable batches', () => {
    const batches = [makeBatch({ quantityReceived: 10 }), makeBatch({ quantityReceived: 5 })]
    expect(calculateUsableStock(batches)).toBe(15)
  })

  it('skips unusable batches', () => {
    const batches = [makeBatch({ quantityReceived: 10 }), makeBatch({ status: 'RECALLED', quantityReceived: 99 })]
    expect(calculateUsableStock(batches)).toBe(10)
  })

  it('uses the item quantity for { batch, quantity } items', () => {
    const items = [
      { batch: makeBatch({ quantityReceived: 100 }), quantity: 7 },
      { batch: makeBatch({ status: 'EXPIRED' }), quantity: 50 },
    ]
    expect(calculateUsableStock(items)).toBe(7)
  })

  it('counts an item quantity of 0 as 0, not as quantityReceived', () => {
    expect(calculateUsableStock([{ batch: makeBatch({ quantityReceived: 100 }), quantity: 0 }])).toBe(0)
  })

  it('ignores negative quantities', () => {
    const items = [{ batch: makeBatch(), quantity: -5 }, { batch: makeBatch(), quantity: 3 }]
    expect(calculateUsableStock(items)).toBe(3)
  })

  it('counts what is left in inventory, not what was originally received', () => {
    const batch = makeBatch({ quantityReceived: 100, inventory: [{ quantity: 15 }, { quantity: 5 }] })
    expect(calculateUsableStock([batch])).toBe(20)
  })

  it.each([undefined, null, 'not an array'])('returns 0 for %s', (value) => {
    expect(calculateUsableStock(value)).toBe(0)
  })
})

describe('allocateStock', () => {
  const allocated = (result) => result.allocations.map((a) => [a.batchId, a.quantity])

  it('takes from the earliest-expiring batch first (FEFO)', () => {
    const batches = [
      makeBatch({ id: 'late', expiryDate: '2027-06-01', quantityReceived: 10 }),
      makeBatch({ id: 'early', expiryDate: '2026-12-01', quantityReceived: 10 }),
    ]
    expect(allocated(allocateStock(batches, 5))).toEqual([['early', 5]])
  })

  it('splits a request across batches when one is not enough', () => {
    const batches = [
      makeBatch({ id: 'late', expiryDate: '2027-06-01', quantityReceived: 10 }),
      makeBatch({ id: 'early', expiryDate: '2026-12-01', quantityReceived: 4 }),
    ]
    const result = allocateStock(batches, 6)
    expect(allocated(result)).toEqual([['early', 4], ['late', 2]])
    expect(result).toMatchObject({ allocatedTotal: 6, remainingUnfulfilled: 0, isSufficient: true })
  })

  it('includes batch details in each allocation', () => {
    const batch = makeBatch({ id: 'b9', batchNumber: 'B-009', expiryDate: '2026-12-01' })
    expect(allocateStock([batch], 1).allocations[0]).toEqual({
      batchId: 'b9',
      batchNumber: 'B-009',
      quantity: 1,
      expiryDate: '2026-12-01',
    })
  })

  it('reports a shortfall when there is not enough stock', () => {
    const result = allocateStock([makeBatch({ quantityReceived: 3 })], 10)
    expect(result).toMatchObject({ allocatedTotal: 3, remainingUnfulfilled: 7, isSufficient: false })
  })

  it('never allocates from expired or blocked batches', () => {
    const batches = [
      makeBatch({ id: 'expired', expiryDate: '2026-01-01' }),
      makeBatch({ id: 'recalled', status: 'RECALLED' }),
      makeBatch({ id: 'good', expiryDate: '2027-01-01' }),
    ]
    expect(allocated(allocateStock(batches, 5))).toEqual([['good', 5]])
  })

  it('uses batches without an expiry date last', () => {
    const batches = [
      makeBatch({ id: 'no-expiry', expiryDate: null, quantityReceived: 10 }),
      makeBatch({ id: 'dated', expiryDate: '2027-01-01', quantityReceived: 2 }),
    ]
    expect(allocated(allocateStock(batches, 5))).toEqual([['dated', 2], ['no-expiry', 3]])
  })

  it('uses the inventory total rather than quantityReceived when inventory is present', () => {
    const batch = makeBatch({ quantityReceived: 100, inventory: [{ quantity: 2 }, { quantity: 1 }] })
    expect(allocateStock([batch], 10)).toMatchObject({ allocatedTotal: 3, isSufficient: false })
  })

  it('skips batches with no stock', () => {
    const batches = [
      makeBatch({ id: 'empty', expiryDate: '2026-10-01', quantityReceived: 0 }),
      makeBatch({ id: 'full', expiryDate: '2027-01-01', quantityReceived: 5 }),
    ]
    expect(allocated(allocateStock(batches, 2))).toEqual([['full', 2]])
  })

  it.each([0, -3])('returns an empty, sufficient result for a request of %s', (qty) => {
    expect(allocateStock([makeBatch()], qty)).toEqual({
      allocations: [],
      allocatedTotal: 0,
      remainingUnfulfilled: 0,
      isSufficient: true,
    })
  })
})

describe('combineOrderLines', () => {
  it('adds up lines for the same batch, keeping the order they were first added', () => {
    const lines = [
      { itemId: 'b1', quantity: 3 },
      { itemId: 'b2', quantity: 1 },
      { itemId: 'b1', quantity: 5 },
    ]

    expect(combineOrderLines(lines)).toEqual([
      { itemId: 'b1', quantity: 8 },
      { itemId: 'b2', quantity: 1 },
    ])
    // The lines are the page's form state, so they must not be changed
    expect(lines[0]).toEqual({ itemId: 'b1', quantity: 3 })
  })
})

describe('validateOrderStock', () => {
  function makeProducts(batchOverrides = {}, inventory = [{ quantity: 6 }, { quantity: 4 }]) {
    return [{ id: 'p1', name: 'Panado 500mg', productBatches: [makeBatch({ id: 'b1', ...batchOverrides, inventory })] }]
  }

  it('is valid when every item has enough stock', () => {
    expect(validateOrderStock([{ itemId: 'b1', quantity: 10 }], makeProducts())).toEqual({ valid: true, errors: [] })
  })

  it('rejects an item whose batch is not in inventory', () => {
    const result = validateOrderStock([{ itemId: 'missing', quantity: 1 }], makeProducts())
    expect(result.valid).toBe(false)
    expect(result.errors[0]).toMatchObject({ itemId: 'missing', requested: 1, available: 0 })
  })

  it('rejects an item whose batch is not usable', () => {
    const result = validateOrderStock([{ itemId: 'b1', quantity: 1 }], makeProducts({ status: 'RECALLED' }))
    expect(result.valid).toBe(false)
    expect(result.errors[0]).toMatchObject({ batchId: 'b1', productName: 'Panado 500mg', available: 10 })
    expect(result.errors[0].reason).toContain('RECALLED')
  })

  it('rejects an item whose batch has expired', () => {
    const result = validateOrderStock([{ itemId: 'b1', quantity: 1 }], makeProducts({ expiryDate: '2026-01-01' }))
    expect(result.valid).toBe(false)
  })

  it('rejects an item that asks for more than is available', () => {
    const result = validateOrderStock([{ itemId: 'b1', quantity: 11 }], makeProducts())
    expect(result.valid).toBe(false)
    expect(result.errors[0]).toMatchObject({ batchId: 'b1', requested: 11, available: 10 })
    expect(result.errors[0].reason).toBe(
      'Insufficient stock: Panado 500mg (batch B-001) has 10 available, but this order requires 11.',
    )
  })

  it('checks lines for the same batch against its stock as one combined quantity', () => {
    // 6 + 5 = 11, but only 10 are in stock
    const result = validateOrderStock(
      [
        { itemId: 'b1', quantity: 6 },
        { itemId: 'b1', quantity: 5 },
      ],
      makeProducts(),
    )

    expect(result.valid).toBe(false)
    // One issue for the batch, not one per line
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0]).toMatchObject({ batchId: 'b1', requested: 11, available: 10 })
  })

  it('reports an error for every failing item', () => {
    const items = [
      { itemId: 'b1', quantity: 50 },
      { itemId: 'missing', quantity: 1 },
    ]
    expect(validateOrderStock(items, makeProducts()).errors).toHaveLength(2)
  })

  it('ignores items without an itemId', () => {
    expect(validateOrderStock([{ quantity: 5 }], makeProducts()).valid).toBe(true)
  })

  it.each([undefined, 0, -1])('rejects an item with an invalid quantity (%s)', (quantity) => {
    expect(validateOrderStock([{ itemId: 'b1', quantity }], makeProducts()).valid).toBe(false)
  })

  it('handles missing products', () => {
    expect(validateOrderStock([{ itemId: 'b1', quantity: 1 }], null).valid).toBe(false)
  })
})

describe('formatInventoryMutationAuditLog', () => {
  it('builds an inventory audit record with sensible defaults', () => {
    const record = formatInventoryMutationAuditLog({ batchId: 'b1' })
    expect(record).toEqual({
      userId: null,
      entity: 'INVENTORY',
      entityId: 'b1',
      action: 'SCAN_MUTATE_INVENTORY',
      details: expect.any(String),
      createdAt: TODAY().toISOString(),
    })
    expect(JSON.parse(record.details)).toEqual({
      quantityChange: 0,
      movementType: 'ADJUSTMENT',
      timestamp: TODAY().toISOString(),
    })
  })

  it('includes the given values and extra details', () => {
    const record = formatInventoryMutationAuditLog({
      batchId: 'b1',
      userId: 'u1',
      action: 'MANUAL_ADJUST',
      quantityChange: -3,
      movementType: 'SHIPMENT',
      additionalDetails: { reason: 'damaged' },
    })
    expect(record).toMatchObject({ userId: 'u1', action: 'MANUAL_ADJUST' })
    expect(JSON.parse(record.details)).toMatchObject({ quantityChange: -3, movementType: 'SHIPMENT', reason: 'damaged' })
  })

  it('uses null as the entityId when there is no batchId', () => {
    expect(formatInventoryMutationAuditLog({}).entityId).toBeNull()
  })
})
