import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen, within } from '@testing-library/react' // (Testing Library. 2025)
import { renderWithProviders } from '../../../test/utils'
import Dashboard from './Dashboard'

const MAIN_STORE = { id: 'location-main-store', name: 'Main Store' }
const COLD_ROOM = { id: 'location-cold-room', name: 'Cold Room' }

interface Product {
  id: string
  name: string
  sku: string
  nappiCode: string | null
  category: string | null
  unit: string | null
  minimumStock: number | null
}

// A product with no minimum stock, so it only counts as low stock when a test gives it one
function product(name: string, overrides: Partial<Product> = {}): Product {
  return {
    id: `product-${name}`,
    name,
    sku: `SKU-${name}`,
    nappiCode: null,
    category: 'Analgesics',
    unit: 'box',
    minimumStock: null,
    ...overrides,
  }
}

interface RowOptions {
  product: Product
  quantity: number
  batchNumber?: string
  batchId?: string
  location?: { id: string; name: string }
  status?: string
  expiryDate?: string | null
  landedCost?: number | null
  purchasePrice?: number
}

// One inventory record: an available batch of the product that expires in 2099, held at one location
function inventoryRow({
  product,
  quantity,
  batchNumber = 'B-001',
  batchId = `batch-${product.name}-${batchNumber}`,
  location = MAIN_STORE,
  status = 'AVAILABLE',
  expiryDate = '2099-12-31',
  landedCost = 25,
  purchasePrice = 20,
}: RowOptions) {
  return {
    batch: { id: batchId, batchNumber, status, expiryDate, landedCost, purchasePrice, product },
    location,
    quantity,
  }
}

interface OrderOptions {
  orderNumber: string
  status?: string
  total?: number
  createdAt?: string
  hospital?: string
}

// A pending order for Tygerberg Hospital, placed earlier this month
function order({
  orderNumber,
  status = 'PENDING',
  total = 1000,
  createdAt = '2026-09-10T08:00:00Z',
  hospital = 'Tygerberg Hospital',
}: OrderOptions) {
  return {
    id: `order-${orderNumber}`,
    orderNumber,
    status,
    total,
    createdAt,
    hospital: { id: `hospital-${hospital}`, name: hospital },
  }
}

// What the mocked ListInventory and ListOrders return, which each test can change
const query = vi.hoisted(() => ({
  inventories: [] as unknown[],
  orders: [] as unknown[],
  inventoryLoading: false,
  ordersLoading: false,
  inventoryError: null as Error | null,
  ordersError: null as Error | null,
  // Whether the Dashboard asked for orders at all, which depends on the role
  ordersEnabled: undefined as boolean | undefined,
}))

vi.mock('@dataconnect/generated/react', () => ({
  useListInventory: () => ({
    data: query.inventoryLoading || query.inventoryError ? undefined : { inventories: query.inventories },
    isLoading: query.inventoryLoading,
    error: query.inventoryError,
  }),
  useListOrders: (options?: { enabled?: boolean }) => {
    query.ordersEnabled = options?.enabled
    return {
    data: query.ordersLoading || query.ordersError ? undefined : { orders: query.orders },
    isLoading: query.ordersLoading,
    error: query.ordersError,
    }
  },
}))

// Recharts' ResponsiveContainer needs ResizeObserver, which jsdom doesn't have, and drawing the charts is out of scope
vi.mock('recharts', () => {
  const Nothing = () => null
  return {
    ResponsiveContainer: Nothing,
    BarChart: Nothing,
    Bar: Nothing,
    XAxis: Nothing,
    YAxis: Nothing,
    CartesianGrid: Nothing,
    Tooltip: Nothing,
    PieChart: Nothing,
    Pie: Nothing,
    Cell: Nothing,
  }
})

// Shows the dashboard with these inventory records and orders
function renderDashboard({ inventories = [], orders = [], role }: { inventories?: unknown[]; orders?: unknown[]; role?: string } = {}) {
  query.inventories = inventories
  query.orders = orders
  return renderWithProviders(<Dashboard />, { role })
}

// An element's text with the non-breaking spaces en-ZA puts in numbers made ordinary, e.g. "R 1 234,50"
function text(element: Element) {
  return (element.textContent ?? '').replace(/\s+/g, ' ').trim()
}

// A summary card's figure (above its label), the line under its label, and the page it links to
function card(label: string) {
  const labelElement = screen.getByText(label)
  return {
    value: text(labelElement.previousElementSibling!),
    subtext: text(labelElement.nextElementSibling!),
    link: labelElement.closest('a')!.getAttribute('href'),
  }
}

// Each entry in the list under a panel heading as the text of its lines, e.g. ['Betadine', 'NAPPI: 715432001', '10 box remaining', 'Low Stock']
function panelEntries(heading: string) {
  const panel = screen.getByRole('heading', { name: heading }).parentElement!.parentElement!
  return Array.from(panel.lastElementChild!.children).map((entry) =>
    Array.from(entry.querySelectorAll('p, span'))
      .map(text)
      .filter((line) => line !== '' && line !== '·'),
  )
}

function alerts() {
  return panelEntries('Stock & Expiry Alerts')
}

// Only the Low Stock and Out of Stock alerts, since expired and expiring stock get alerts of their own
function stockAlerts() {
  return alerts().filter((lines) => ['Low Stock', 'Out of Stock'].includes(lines[lines.length - 1]))
}

function expiringAlerts() {
  return alerts().filter((lines) => lines[lines.length - 1] === 'Expiring')
}

beforeEach(() => {
  // Only the date is faked, so every test runs on 30 Sep 2026 at 10:00 local time
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 8, 30, 10, 0))

  query.inventories = []
  query.orders = []
  query.inventoryLoading = false
  query.ordersLoading = false
  query.inventoryError = null
  query.ordersError = null
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('Dashboard', () => {
  it('values usable stock only, and counts only products that have usable stock as SKUs in stock', () => {
    const panado = product('Panado 500mg')
    renderDashboard({
      inventories: [
        inventoryRow({ product: panado, quantity: 10 }),
        // Stock added through Add Inventory has no landed cost, so its purchase price is used
        inventoryRow({ product: panado, quantity: 4, location: COLD_ROOM, landedCost: null, purchasePrice: 18.5 }),
        inventoryRow({ product: product('Betadine'), quantity: 6 }),
        // Expired stock has no value, and its product has nothing usable in stock
        inventoryRow({ product: product('Nitrile Gloves'), quantity: 50, status: 'EXPIRED' }),
        // Nothing left of this product
        inventoryRow({ product: product('Swabs'), quantity: 0 }),
      ],
    })

    const value = card('Total Inventory Value')
    // 250 + 74 for Panado and 150 for Betadine
    expect(value.value).toBe('R 474,00')
    expect(value.subtext).toBe('2 SKUs in stock')
  })

  it('counts and lists low stock once per product from its usable stock, showing a product whose stock has all expired as Out of Stock', () => {
    const panado = product('Panado 500mg', { nappiCode: '704522001', minimumStock: 10 })
    const betadine = product('Betadine', { nappiCode: '715432001', minimumStock: 10 })
    const stent = product('Drug Eluting Coronary Stent', { nappiCode: '738291001', unit: 'each', minimumStock: 10 })
    renderDashboard({
      inventories: [
        // Each record is below the minimum of 10, but together they're above it
        inventoryRow({ product: panado, quantity: 6 }),
        inventoryRow({ product: panado, quantity: 6, location: COLD_ROOM }),
        // Together exactly at the minimum of 10, which counts as low
        inventoryRow({ product: betadine, quantity: 4, batchNumber: 'B-002' }),
        inventoryRow({ product: betadine, quantity: 6, batchNumber: 'B-003' }),
        // 87 units, but all expired, so none of it can be used
        inventoryRow({ product: stent, quantity: 87, status: 'EXPIRED' }),
      ],
    })

    expect(card('Low Stock Alerts').value).toBe('2')
    expect(stockAlerts()).toEqual([
      ['Betadine', 'NAPPI: 715432001', '10 box remaining', 'Low Stock'],
      ['Drug Eluting Coronary Stent', 'NAPPI: 738291001', '0 each remaining', 'Out of Stock'],
    ])
  })

  it('never counts or lists a product with no minimum stock as low, even with nothing usable left', () => {
    renderDashboard({
      inventories: [
        inventoryRow({ product: product('Panado 500mg', { minimumStock: 0 }), quantity: 0 }),
        inventoryRow({ product: product('Betadine', { minimumStock: null }), quantity: 0 }),
        inventoryRow({ product: product('Nitrile Gloves', { minimumStock: null }), quantity: 20, status: 'EXPIRED' }),
      ],
    })

    expect(card('Low Stock Alerts').value).toBe('0')
    expect(stockAlerts()).toEqual([])
  })

  it('counts pending, confirmed and shipped orders as active, the same as the Orders page', () => {
    renderDashboard({
      orders: [
        order({ orderNumber: 'ORD-001', status: 'PENDING' }),
        order({ orderNumber: 'ORD-002', status: 'PENDING' }),
        order({ orderNumber: 'ORD-003', status: 'CONFIRMED' }),
        order({ orderNumber: 'ORD-004', status: 'SHIPPED' }),
        order({ orderNumber: 'ORD-005', status: 'DELIVERED' }),
        order({ orderNumber: 'ORD-006', status: 'CANCELLED' }),
      ],
    })

    const active = card('Active Orders')
    expect(active.value).toBe('4')
    expect(active.subtext).toBe('Pending, confirmed & shipped')
  })

  it('lists the 5 newest orders, newest first, with their real status and no item count', () => {
    renderDashboard({
      orders: [
        order({ orderNumber: 'ORD-003', status: 'SHIPPED', createdAt: '2026-09-15T12:00:00Z' }),
        // The oldest, so it's left out
        order({ orderNumber: 'ORD-001', createdAt: '2026-09-01T12:00:00Z' }),
        order({ orderNumber: 'ORD-006', createdAt: '2026-09-29T12:00:00Z' }),
        order({ orderNumber: 'ORD-002', status: 'CONFIRMED', total: 2450, createdAt: '2026-09-20T12:00:00Z', hospital: 'Groote Schuur Hospital' }),
        order({ orderNumber: 'ORD-005', status: 'CANCELLED', createdAt: '2026-09-10T12:00:00Z' }),
        order({ orderNumber: 'ORD-004', status: 'DELIVERED', createdAt: '2026-09-25T12:00:00Z' }),
      ],
    })

    expect(panelEntries('Recent Orders')).toEqual([
      ['Tygerberg Hospital', 'ORD-006', 'Pending', 'R 1 000'],
      ['Tygerberg Hospital', 'ORD-004', 'Delivered', 'R 1 000'],
      ['Groote Schuur Hospital', 'ORD-002', 'Confirmed', 'R 2 450'],
      ['Tygerberg Hospital', 'ORD-003', 'Shipped', 'R 1 000'],
      ['Tygerberg Hospital', 'ORD-005', 'Cancelled', 'R 1 000'],
    ])
  })

  it.each([
    ['within one year', new Date(2026, 8, 30, 10, 0), '(Apr – Sept 2026)'],
    ['across two years', new Date(2026, 2, 15, 10, 0), '(Oct 2025 – Mar 2026)'],
  ])('titles the revenue chart Monthly Revenue and names the 6 months it covers, %s', (_case, today, months) => {
    vi.setSystemTime(today)
    renderDashboard()

    screen.getByRole('heading', { level: 3, name: 'Monthly Revenue' })
    screen.getByText(`Delivered order revenue in ZAR ${months}`)
  })

  it('names each category with usable value in the category legend, most valuable first, grouping those without one as Uncategorised', () => {
    renderDashboard({
      inventories: [
        inventoryRow({ product: product('Panado 500mg'), quantity: 10 }),
        inventoryRow({ product: product('Nitrile Gloves', { category: 'Consumables' }), quantity: 100, landedCost: 12.5 }),
        // No category, a blank one and a whitespace-only one, together worth 100 + 120 + 20
        inventoryRow({ product: product('Swabs', { category: null }), quantity: 20, landedCost: 5 }),
        inventoryRow({ product: product('Bandages', { category: '' }), quantity: 3, landedCost: 40 }),
        inventoryRow({ product: product('Gauze', { category: '   ' }), quantity: 2, landedCost: 10 }),
        // Worth R 0, since its only stock has expired
        inventoryRow({ product: product('Betadine', { category: 'Antiseptics' }), quantity: 40, status: 'EXPIRED' }),
        // Worth R 0, since nothing is left
        inventoryRow({ product: product('Syringes', { category: 'Wound Care' }), quantity: 0 }),
      ],
    })

    // Worth 1 250, 250 and 240
    expect(panelEntries('Inventory by Category')).toEqual([['Consumables'], ['Analgesics'], ['Uncategorised']])
  })

  it('warns about the 2 usable batches with stock that expire soonest, including one expiring today', () => {
    const panado = product('Panado 500mg')
    renderDashboard({
      inventories: [
        // Expires today, but has no stock left
        inventoryRow({ product: product('Bandages'), quantity: 0, expiryDate: '2026-09-30' }),
        // Expires tomorrow, but has been recalled
        inventoryRow({ product: product('Swabs'), quantity: 5, status: 'RECALLED', expiryDate: '2026-10-01' }),
        // Expires today, and is held at two locations but warned about once
        inventoryRow({ product: panado, quantity: 5, expiryDate: '2026-09-30' }),
        inventoryRow({ product: panado, quantity: 2, location: COLD_ROOM, expiryDate: '2026-09-30' }),
        // Third soonest, so it isn't shown
        inventoryRow({ product: product('Nitrile Gloves'), quantity: 10, expiryDate: '2026-10-20' }),
        inventoryRow({ product: product('Betadine'), quantity: 3, expiryDate: '2026-10-01' }),
      ],
    })

    expect(expiringAlerts()).toEqual([
      ['Panado 500mg', 'Expires today (2026/09/30)', 'Expiring'],
      ['Betadine', 'Expires in 1 day (2026/10/01)', 'Expiring'],
    ])
  })

  it('only warns about expiry up to 180 days ahead', () => {
    renderDashboard({
      inventories: [
        inventoryRow({ product: product('Panado 500mg'), quantity: 5, expiryDate: '2027-03-29' }),
        inventoryRow({ product: product('Betadine'), quantity: 5, expiryDate: '2027-03-30' }),
      ],
    })

    expect(expiringAlerts()).toEqual([['Panado 500mg', 'Expires in 180 days (2027/03/29)', 'Expiring']])
  })

  it('warns about expired stock that is still held, longest-expired first, between the stock and expiring alerts', () => {
    const betadine = product('Betadine')
    renderDashboard({
      inventories: [
        // Low stock, and the only usable stock besides the syringes
        inventoryRow({ product: product('Panado 500mg', { nappiCode: '704522001', minimumStock: 20 }), quantity: 10 }),
        // Third longest expired, so it isn't shown
        inventoryRow({ product: product('Dual-Chamber Pulse Generator', { unit: 'each' }), quantity: 1, expiryDate: '2026-09-23' }),
        // Still marked AVAILABLE, but its expiry date has passed
        inventoryRow({ product: product('Drug Eluting Coronary Stent', { unit: 'each' }), quantity: 87, expiryDate: '2026-07-27' }),
        // Marked EXPIRED, and held at two locations
        inventoryRow({ product: betadine, quantity: 40, status: 'EXPIRED', expiryDate: '2026-08-15' }),
        inventoryRow({ product: betadine, quantity: 10, location: COLD_ROOM, status: 'EXPIRED', expiryDate: '2026-08-15' }),
        // Expired, but none of it is held
        inventoryRow({ product: product('Gauze'), quantity: 0, expiryDate: '2026-06-01' }),
        // Past its date, but recalled rather than expired
        inventoryRow({ product: product('Swabs'), quantity: 5, status: 'RECALLED', expiryDate: '2026-05-01' }),
        inventoryRow({ product: product('Syringes'), quantity: 3, expiryDate: '2026-10-10' }),
      ],
    })

    expect(alerts()).toEqual([
      ['Panado 500mg', 'NAPPI: 704522001', '10 box remaining', 'Low Stock'],
      ['Drug Eluting Coronary Stent', 'Expired on 2026/07/27 · 87 each held', 'Expired'],
      ['Betadine', 'Expired on 2026/08/15 · 50 box held', 'Expired'],
      ['Syringes', 'Expires in 10 days (2026/10/10)', 'Expiring'],
    ])

    // Expired stock is still left out of the value and the products in stock, 250 + 75
    const value = card('Total Inventory Value')
    expect(value.value).toBe('R 325,00')
    expect(value.subtext).toBe('2 SKUs in stock')
  })

  it('says so when there are no orders and nothing to alert about', () => {
    // Plenty of stock, no minimum and a far-off expiry, so nothing needs an alert
    renderDashboard({ inventories: [inventoryRow({ product: product('Panado 500mg'), quantity: 10 })] })

    screen.getByText('No recent orders.')
    screen.getByText('No stock or expiry alerts.')
  })

  it.each(['inventory', 'orders'])('shows a loading message instead of zero figures while the %s load', (loading) => {
    query.inventoryLoading = loading === 'inventory'
    query.ordersLoading = loading === 'orders'
    renderDashboard()

    screen.getByText('Loading dashboard...')
    screen.getByRole('heading', { level: 1, name: 'Operations Dashboard' })
    expect(screen.queryByText('Total Inventory Value')).toBeNull()
    expect(screen.queryByText('R 0,00')).toBeNull()
  })

  it("shows — for the order figures and says the orders couldn't load when they fail, and logs the real error", () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const failure = new Error('Inactive users cannot view orders.')
    query.ordersError = failure
    renderDashboard({ inventories: [inventoryRow({ product: product('Panado 500mg'), quantity: 10 })] })

    expect(card('Active Orders').value).toBe('—')
    expect(card('Revenue This Month').value).toBe('—')
    // Once for the revenue chart and once for Recent Orders, which doesn't claim there are none
    expect(screen.getAllByText('Could not load orders.')).toHaveLength(2)
    expect(screen.queryByText('No recent orders.')).toBeNull()

    // The inventory still shows as normal
    expect(card('Total Inventory Value').value).toBe('R 250,00')

    expect(consoleError.mock.calls.filter((args) => args.includes(failure))).toHaveLength(1)
  })

  it("shows — for the inventory figures and says the inventory couldn't load when it fails, and logs the real error", () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const failure = new Error('Network error')
    query.inventoryError = failure
    renderDashboard({ orders: [order({ orderNumber: 'ORD-001' })] })

    const value = card('Total Inventory Value')
    expect(value.value).toBe('—')
    expect(value.subtext).toBe('— SKUs in stock')
    expect(card('Low Stock Alerts').value).toBe('—')
    // Once for the category chart and once for the alerts, which don't claim there are none
    expect(screen.getAllByText('Could not load inventory.')).toHaveLength(2)
    expect(screen.queryByText('No stock or expiry alerts.')).toBeNull()

    // The orders still show as normal
    expect(card('Active Orders').value).toBe('1')

    expect(consoleError.mock.calls.filter((args) => args.includes(failure))).toHaveLength(1)
  })

  it("adds up only this month's delivered orders for Revenue This Month, and links to the orders", () => {
    renderDashboard({
      orders: [
        order({ orderNumber: 'ORD-001', status: 'DELIVERED', total: 1500, createdAt: '2026-09-05T12:00:00Z' }),
        order({ orderNumber: 'ORD-002', status: 'DELIVERED', total: 2300.5, createdAt: '2026-09-28T12:00:00Z' }),
        // Delivered, but placed last month
        order({ orderNumber: 'ORD-003', status: 'DELIVERED', total: 9000, createdAt: '2026-08-31T12:00:00Z' }),
        // Placed this month, but not delivered
        order({ orderNumber: 'ORD-004', status: 'PENDING', total: 4000, createdAt: '2026-09-15T12:00:00Z' }),
        order({ orderNumber: 'ORD-005', status: 'CANCELLED', total: 700, createdAt: '2026-09-16T12:00:00Z' }),
      ],
    })

    const revenue = card('Revenue This Month')
    // 1 500 + 2 300,50, with VAT included in each order's total
    expect(revenue.value).toBe('R 3 800,50')
    // The figure comes from orders, not invoices
    expect(revenue.link).toBe('/orders')
  })
})
// Every role opens the Dashboard, but only sees the parts for pages it can open 
describe('Dashboard by role', () => {
  it.each([
    ['ADMIN', ['Add Inventory', 'New Order']],
    ['MANAGER', []],
    ['SALES_REP', ['New Order']],
    ['INVENTORY_CLERK', ['Add Inventory']],
    ['SUPPLIER_COORDINATOR', []],
  ])('offers a %s only the shortcuts to pages they can open: %j', (role, shortcuts) => {
    renderDashboard({ role })

    const offered = ['Add Inventory', 'New Order'].filter((name) => screen.queryByRole('link', { name }))
    expect(offered).toEqual(shortcuts)
  })

  it.each(['INVENTORY_CLERK', 'SUPPLIER_COORDINATOR'])(
    'shows a %s stock alerts but no orders, revenue or stock values, and never asks for orders',
    (role) => {
      renderDashboard({ role, inventories: [inventoryRow({ product: product('Betadine'), quantity: 2 })] })

      expect(query.ordersEnabled).toBe(false)
      screen.getByText('Low Stock Alerts')
      screen.getByRole('heading', { name: 'Stock & Expiry Alerts' })
      for (const hidden of ['Total Inventory Value', 'Active Orders', 'Revenue This Month', 'Monthly Revenue', 'Inventory by Category', 'Recent Orders']) {
        expect(screen.queryByText(hidden)).toBeNull()
      }
    },
  )

  it('shows a Manager every section, with orders loaded', () => {
    renderDashboard({ role: 'MANAGER' })

    expect(query.ordersEnabled).toBe(true)
    for (const shown of ['Total Inventory Value', 'Low Stock Alerts', 'Active Orders', 'Revenue This Month', 'Monthly Revenue', 'Inventory by Category', 'Recent Orders']) {
      screen.getByText(shown)
    }
  })
})
/*
Testing Library. 2025. API. [Online]. Available at: https://testing-library.com/docs/react-testing-library/api/ [Accessed 2 October 2026].
*/