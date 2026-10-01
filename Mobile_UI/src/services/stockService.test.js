import { isBatchUsable, calculateUsableStock } from './stockService'

// Today for every test is 23 Sep 2026, noon local time
const TODAY = () => new Date(2026, 8, 23, 12, 0)

beforeEach(() => {
  jest.useFakeTimers()
  jest.setSystemTime(TODAY())
})

afterEach(() => {
  jest.useRealTimers()
})

// ProductBatch.expiryDate is a GraphQL Date, so the app receives date-only strings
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

  // The timezone behind UTC case is in stockService.timezone.test.js, as it needs its own test environment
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
