import { getBatchStatusLabel, getInventoryRowStatus, getCategoryLabel } from './inventoryService'

// Today for every test is 23 Sep 2026, noon local time
beforeEach(() => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date(2026, 8, 23, 12, 0))
})

afterEach(() => {
  jest.useRealTimers()
})

// Expiry dates after today and before today
const IN_DATE = '2026-12-31'
const PAST_DATE = '2026-09-22'

// An inventory row as ListInventory returns it: one batch at one location
function row({ status = 'AVAILABLE', expiryDate = IN_DATE, quantity = 50, minimumStock = 10 } = {}) {
  return {
    batch: { status, expiryDate, product: { minimumStock } },
    location: { name: 'Main Store' },
    quantity,
  }
}

describe('getBatchStatusLabel', () => {
  it.each([
    ['AVAILABLE', IN_DATE, 'Available'],
    ['AVAILABLE', PAST_DATE, 'Expired'],
    ['EXPIRED', IN_DATE, 'Expired'],
    // The batch's own status wins over its expiry date
    ['RECALLED', PAST_DATE, 'Recalled'],
    ['RESERVED', PAST_DATE, 'Reserved'],
    ['DISPATCHED', PAST_DATE, 'Dispatched'],
  ])('labels a %s batch expiring %s as %s', (status, expiryDate, label) => {
    expect(getBatchStatusLabel({ status, expiryDate })).toBe(label)
  })
})

describe('getInventoryRowStatus', () => {
  it.each([
    ['nothing left', { quantity: 0 }, 'Out of Stock'],
    ['exactly the minimum', { quantity: 10 }, 'Low Stock'],
    ['below the minimum', { quantity: 4 }, 'Low Stock'],
    ['above the minimum', { quantity: 11 }, 'In Stock'],
    ['stock and no minimum set', { quantity: 5, minimumStock: null }, 'In Stock'],
  ])('gives an in-date AVAILABLE row with %s its stock level', (_case, values, status) => {
    expect(getInventoryRowStatus(row(values))).toBe(status)
  })

  it.each([
    ['RECALLED with nothing left', { status: 'RECALLED', quantity: 0 }, 'Recalled'],
    ['RESERVED below its minimum', { status: 'RESERVED', quantity: 3 }, 'Reserved'],
    ['DISPATCHED with plenty left', { status: 'DISPATCHED', quantity: 50 }, 'Dispatched'],
    ['EXPIRED below its minimum', { status: 'EXPIRED', quantity: 5 }, 'Expired'],
    ['AVAILABLE past its expiry date with nothing left', { expiryDate: PAST_DATE, quantity: 0 }, 'Expired'],
  ])('never gives a stock level to a row that is %s', (_case, values, status) => {
    expect(getInventoryRowStatus(row(values))).toBe(status)
  })
})

describe('getCategoryLabel', () => {
  it.each([
    ['Analgesics', 'Analgesics'],
    ['  Analgesics  ', 'Analgesics'],
    [null, 'Uncategorised'],
    ['', 'Uncategorised'],
    ['   ', 'Uncategorised'],
  ])('shows %p as %p', (category, label) => {
    expect(getCategoryLabel(category)).toBe(label)
  })
})
