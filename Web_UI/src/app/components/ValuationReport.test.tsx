import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen, within } from '@testing-library/react'
import { renderWithProviders } from '../../../test/utils'
import ValuationReport from './ValuationReport'

const MAIN_STORE = { id: 'location-main-store', name: 'Main Store' }
const COLD_ROOM = { id: 'location-cold-room', name: 'Cold Room' }

interface Product {
  id: string
  name: string
  sku: string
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

// What the mocked ListInventory returns, which each test can change
const query = vi.hoisted(() => ({ inventories: [] as unknown[], error: null as Error | null }))

vi.mock('@dataconnect/generated/react', () => ({
  useListInventory: () => ({
    data: query.error ? undefined : { inventories: query.inventories },
    isLoading: false,
    error: query.error,
  }),
}))

// Shows the page with these inventory records
function renderReport(inventories: unknown[]) {
  query.inventories = inventories
  return renderWithProviders(<ValuationReport />)
}

// An element's text with the non-breaking spaces en-ZA puts in numbers made ordinary, e.g. "R 1 234,50"
function text(element: Element) {
  return (element.textContent ?? '').replace(/\s+/g, ' ').trim()
}

// The figure on a summary card, which sits straight under the card's label
function cardValue(label: string) {
  return text(screen.getByText(label).nextElementSibling!)
}

// The Inventory Details table's rows, without its heading row
function detailRows() {
  return within(screen.getByRole('table')).getAllByRole('row').slice(1)
}

// Each row of the Inventory Details table as text, taking just the product's name from its name and SKU cell
function detailTable() {
  return detailRows().map((row) => {
    const [productCell, ...cells] = within(row).getAllByRole('cell')
    return [text(productCell.firstElementChild ?? productCell), ...cells.map(text)]
  })
}

// Each entry in the list under a section heading, e.g. "Inventory by Category", as the text of each line in it
function sectionEntries(heading: string) {
  const section = screen.getByRole('heading', { level: 2, name: heading }).closest('.rounded-xl')!
  const list = section.lastElementChild!
  return Array.from(list.children).map((entry) => Array.from(entry.querySelectorAll('p')).map(text))
}

beforeEach(() => {
  query.inventories = []
  query.error = null
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ValuationReport', () => {
  it('values each record at quantity × landed cost and adds them up on the summary cards', () => {
    const panado = product('Panado 500mg')
    const gloves = product('Nitrile Gloves', { category: 'Consumables', unit: 'pack' })
    // Every batch also has a purchase price of R 20, which isn't used while it has a landed cost
    renderReport([
      inventoryRow({ product: panado, quantity: 100 }),
      inventoryRow({ product: panado, quantity: 4, batchNumber: 'B-002', location: COLD_ROOM, landedCost: 30 }),
      inventoryRow({ product: gloves, quantity: 6, landedCost: 12.5 }),
    ])

    expect(detailTable()).toEqual([
      ['Panado 500mg', 'Analgesics', 'B-001', 'Main Store', 'Available', '100 box', 'R 25,00', 'R 2 500,00'],
      ['Panado 500mg', 'Analgesics', 'B-002', 'Cold Room', 'Available', '4 box', 'R 30,00', 'R 120,00'],
      ['Nitrile Gloves', 'Consumables', 'B-001', 'Main Store', 'Available', '6 pack', 'R 12,50', 'R 75,00'],
    ])

    // 2 500 + 120 + 75
    expect(cardValue('Total Inventory Value')).toBe('R 2 695,00')
    expect(cardValue('Total Quantity')).toBe('110')
    expect(cardValue('Inventory Records')).toBe('3')
    // These two cards only count usable stock, unlike the category list and the details table
    screen.getByText('Usable units in stock')
    screen.getByText('Valued records across all locations')

    // The heading matches the Valuation Report link in the sidebar
    screen.getByRole('heading', { level: 1, name: 'Valuation Report' })
  })

  it('values a batch with no landed cost at its purchase price instead of R 0', () => {
    const panado = product('Panado 500mg')
    // Stock added through Add Inventory is saved with a purchase price but no landed cost
    renderReport([
      inventoryRow({ product: panado, quantity: 10, landedCost: null, purchasePrice: 18.5 }),
      inventoryRow({ product: panado, quantity: 4, batchNumber: 'B-002' }),
    ])

    expect(detailTable()).toEqual([
      ['Panado 500mg', 'Analgesics', 'B-001', 'Main Store', 'Available', '10 box', 'R 18,50', 'R 185,00'],
      ['Panado 500mg', 'Analgesics', 'B-002', 'Main Store', 'Available', '4 box', 'R 25,00', 'R 100,00'],
    ])

    // 185 + 100
    expect(cardValue('Total Inventory Value')).toBe('R 285,00')
  })

  it('lists unusable stock after the valued stock, with its status and cost but not valued, and leaves it out of the cards and the top 5', () => {
    const panado = product('Panado 500mg')
    const gloves = product('Nitrile Gloves', { category: 'Consumables', unit: 'pack' })
    renderReport([
      // Loaded first, but listed after the valued record
      inventoryRow({ product: panado, quantity: 40, batchNumber: 'B-002', status: 'EXPIRED' }),
      inventoryRow({ product: panado, quantity: 10 }),
      inventoryRow({ product: gloves, quantity: 5, batchNumber: 'B-003', status: 'RECALLED', landedCost: 12.5 }),
    ])

    expect(detailTable()).toEqual([
      ['Panado 500mg', 'Analgesics', 'B-001', 'Main Store', 'Available', '10 box', 'R 25,00', 'R 250,00'],
      ['Panado 500mg', 'Analgesics', 'B-002', 'Main Store', 'Expired', '40 box', 'R 25,00', 'Not valued'],
      ['Nitrile Gloves', 'Consumables', 'B-003', 'Main Store', 'Recalled', '5 pack', 'R 12,50', 'Not valued'],
    ])

    expect(cardValue('Total Inventory Value')).toBe('R 250,00')
    expect(cardValue('Total Quantity')).toBe('10')
    expect(cardValue('Inventory Records')).toBe('1')

    expect(sectionEntries('Highest Value Inventory')).toEqual([
      ['Panado 500mg', 'SKU-Panado 500mg · Batch B-001', 'R 250,00', '10 box'],
    ])
  })

  it('counts unusable stock in its category\'s records and units, but not in its value', () => {
    const panado = product('Panado 500mg')
    const stent = product('Drug Eluting Coronary Stent', { category: null, unit: 'each' })
    renderReport([
      inventoryRow({ product: panado, quantity: 10 }),
      inventoryRow({ product: panado, quantity: 40, batchNumber: 'B-002', status: 'EXPIRED' }),
      // Stock that is all expired still shows its category, at R 0
      inventoryRow({ product: stent, quantity: 87, batchNumber: 'BS2407001', expiryDate: '2026-07-27', landedCost: 1275 }),
    ])

    expect(sectionEntries('Inventory by Category')).toEqual([
      // 10 usable and 40 expired units, but only the usable 10 are valued
      ['Analgesics', '2 inventory records · 50 units', 'R 250,00'],
      ['Uncategorised', '1 inventory records · 87 units', 'R 0,00'],
    ])
  })

  // A batch's own status wins, and only an AVAILABLE batch past its expiry date shows as Expired
  it.each([
    ['EXPIRED', '2099-12-31', 'Expired'],
    ['AVAILABLE', '2020-01-31', 'Expired'],
    ['RECALLED', '2020-01-31', 'Recalled'],
    ['RESERVED', '2099-12-31', 'Reserved'],
    ['DISPATCHED', '2099-12-31', 'Dispatched'],
  ])('shows %s stock that expires on %s as %s', (status, expiryDate, label) => {
    renderReport([inventoryRow({ product: product('Panado 500mg'), quantity: 5, status, expiryDate })])

    // The Status column comes straight after Location
    expect(detailTable()[0][4]).toBe(label)
  })

  it('hides records with no stock left from the table, the record counts and the top 5', () => {
    const panado = product('Panado 500mg')
    const gloves = product('Nitrile Gloves', { category: 'Consumables', unit: 'pack' })
    renderReport([
      inventoryRow({ product: panado, quantity: 10 }),
      inventoryRow({ product: panado, quantity: 0, batchNumber: 'B-002', location: COLD_ROOM }),
      // The only records in their category, so the category has nothing left to show
      inventoryRow({ product: gloves, quantity: 0, batchNumber: 'B-003' }),
      // Unusable stock with nothing left is hidden too
      inventoryRow({ product: gloves, quantity: 0, batchNumber: 'B-004', status: 'EXPIRED' }),
    ])

    expect(detailTable()).toEqual([
      ['Panado 500mg', 'Analgesics', 'B-001', 'Main Store', 'Available', '10 box', 'R 25,00', 'R 250,00'],
    ])

    expect(cardValue('Total Inventory Value')).toBe('R 250,00')
    expect(cardValue('Total Quantity')).toBe('10')
    expect(cardValue('Inventory Records')).toBe('1')

    expect(sectionEntries('Inventory by Category')).toEqual([
      ['Analgesics', '1 inventory records · 10 units', 'R 250,00'],
    ])
    expect(sectionEntries('Highest Value Inventory')).toEqual([
      ['Panado 500mg', 'SKU-Panado 500mg · Batch B-001', 'R 250,00', '10 box'],
    ])
  })

  it('counts low stock once per product, from its stock at every location and in every batch', () => {
    // Each record is below the minimum of 10, but together they're above it
    const panado = product('Panado 500mg', { minimumStock: 10 })
    // Together exactly at the minimum of 10, which counts as low
    const betadine = product('Betadine', { minimumStock: 10 })
    renderReport([
      inventoryRow({ product: panado, quantity: 6 }),
      inventoryRow({ product: panado, quantity: 6, location: COLD_ROOM }),
      inventoryRow({ product: betadine, quantity: 4, batchNumber: 'B-002' }),
      inventoryRow({ product: betadine, quantity: 6, batchNumber: 'B-003' }),
    ])

    expect(cardValue('Low Stock Items')).toBe('1')
  })

  it('counts a product as low stock when all of its stock is unusable', () => {
    // 50 units, but all in an expired batch, so none of it can be used
    const panado = product('Panado 500mg', { minimumStock: 10 })
    renderReport([inventoryRow({ product: panado, quantity: 50, status: 'EXPIRED' })])

    expect(cardValue('Low Stock Items')).toBe('1')
    // Its expired stock is still worth nothing
    expect(cardValue('Total Inventory Value')).toBe('R 0,00')
  })

  it('counts a product as low stock when its only record has no stock left, even though the record is hidden', () => {
    const panado = product('Panado 500mg', { minimumStock: 5 })
    renderReport([inventoryRow({ product: panado, quantity: 0 })])

    expect(cardValue('Low Stock Items')).toBe('1')
    screen.getByText('No inventory records available.')
  })

  it('never counts a product with no minimum stock as low, even with nothing usable left', () => {
    renderReport([
      inventoryRow({ product: product('Panado 500mg', { minimumStock: 0 }), quantity: 0 }),
      inventoryRow({ product: product('Betadine', { minimumStock: null }), quantity: 0 }),
      inventoryRow({ product: product('Nitrile Gloves', { minimumStock: null }), quantity: 20, status: 'EXPIRED' }),
    ])

    expect(cardValue('Low Stock Items')).toBe('0')
  })

  it('totals each category and lists the most valuable first', () => {
    const panado = product('Panado 500mg')
    const gloves = product('Nitrile Gloves', { category: 'Consumables', unit: 'pack' })
    const swabs = product('Swabs', { category: 'Wound Care', unit: 'pack' })
    renderReport([
      inventoryRow({ product: swabs, quantity: 20, landedCost: 5 }),
      inventoryRow({ product: panado, quantity: 10 }),
      inventoryRow({ product: panado, quantity: 4, batchNumber: 'B-002', location: COLD_ROOM }),
      inventoryRow({ product: gloves, quantity: 100, batchNumber: 'B-003', landedCost: 12.5 }),
    ])

    expect(sectionEntries('Inventory by Category')).toEqual([
      ['Consumables', '1 inventory records · 100 units', 'R 1 250,00'],
      // 250 + 100 from its two records
      ['Analgesics', '2 inventory records · 14 units', 'R 350,00'],
      ['Wound Care', '1 inventory records · 20 units', 'R 100,00'],
    ])
  })

  it('shows products with no category, or a blank one, as Uncategorised in the category list and the details table', () => {
    const panado = product('Panado 500mg')
    const swabs = product('Swabs', { category: null, unit: 'pack' })
    // Mobile's "Select Category" choice saves an empty category
    const bandages = product('Bandages', { category: '', unit: 'roll' })
    const gauze = product('Gauze', { category: '   ' })
    renderReport([
      inventoryRow({ product: panado, quantity: 10 }),
      inventoryRow({ product: swabs, quantity: 20, landedCost: 5 }),
      inventoryRow({ product: bandages, quantity: 3, landedCost: 40 }),
      inventoryRow({ product: gauze, quantity: 2, landedCost: 10 }),
    ])

    // All three are grouped as one Uncategorised category, worth 100 + 120 + 20
    expect(sectionEntries('Inventory by Category')).toEqual([
      ['Analgesics', '1 inventory records · 10 units', 'R 250,00'],
      ['Uncategorised', '3 inventory records · 25 units', 'R 240,00'],
    ])

    expect(detailTable()).toEqual([
      ['Panado 500mg', 'Analgesics', 'B-001', 'Main Store', 'Available', '10 box', 'R 25,00', 'R 250,00'],
      ['Swabs', 'Uncategorised', 'B-001', 'Main Store', 'Available', '20 pack', 'R 5,00', 'R 100,00'],
      ['Bandages', 'Uncategorised', 'B-001', 'Main Store', 'Available', '3 roll', 'R 40,00', 'R 120,00'],
      ['Gauze', 'Uncategorised', 'B-001', 'Main Store', 'Available', '2 box', 'R 10,00', 'R 20,00'],
    ])
  })

  it('lists the 5 most valuable records, most valuable first', () => {
    renderReport([
      inventoryRow({ product: product('Swabs'), quantity: 1, landedCost: 10 }),
      inventoryRow({ product: product('Betadine'), quantity: 2 }),
      inventoryRow({ product: product('Nitrile Gloves'), quantity: 3, landedCost: 100 }),
      inventoryRow({ product: product('Bandages'), quantity: 4 }),
      inventoryRow({ product: product('Panado 500mg'), quantity: 5, landedCost: 40 }),
      inventoryRow({ product: product('Syringes'), quantity: 6 }),
    ])

    // Worth 300, 200, 150, 100 and 50, while Swabs at 10 is left out
    expect(sectionEntries('Highest Value Inventory').map(([name]) => name)).toEqual([
      'Nitrile Gloves',
      'Panado 500mg',
      'Syringes',
      'Bandages',
      'Betadine',
    ])
  })

  it('shows zero totals and says there is nothing to show when there is no inventory', () => {
    renderReport([])

    expect(cardValue('Total Inventory Value')).toBe('R 0,00')
    expect(cardValue('Total Quantity')).toBe('0')
    expect(cardValue('Low Stock Items')).toBe('0')
    expect(cardValue('Inventory Records')).toBe('0')

    // Once under Inventory by Category and once under Highest Value Inventory
    expect(screen.getAllByText('No inventory data available.')).toHaveLength(2)
    screen.getByText('No inventory records available.')
  })

  it('keeps records apart by their batch and location ids, even when batch numbers and location names repeat', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const panado = product('Panado 500mg')
    // A second location that happens to have the same name as the first
    const otherMainStore = { id: 'location-main-store-2', name: 'Main Store' }
    renderReport([
      inventoryRow({ product: panado, quantity: 10 }),
      // Another supplier's batch with the same batch number, at the same location
      inventoryRow({ product: product('Betadine'), quantity: 8 }),
      // The same batch as the first record, at the other Main Store
      inventoryRow({ product: panado, quantity: 6, location: otherMainStore }),
    ])

    expect(detailTable()).toEqual([
      ['Panado 500mg', 'Analgesics', 'B-001', 'Main Store', 'Available', '10 box', 'R 25,00', 'R 250,00'],
      ['Betadine', 'Analgesics', 'B-001', 'Main Store', 'Available', '8 box', 'R 25,00', 'R 200,00'],
      ['Panado 500mg', 'Analgesics', 'B-001', 'Main Store', 'Available', '6 box', 'R 25,00', 'R 150,00'],
    ])

    // React warns when two rows share a key, which can make it show the wrong rows after an update
    const keyWarnings = consoleError.mock.calls.filter((args) => args.some((arg) => String(arg).includes('same key')))
    expect(keyWarnings).toEqual([])
  })

  it('shows an error instead of the report when the inventory cannot be loaded', () => {
    query.error = new Error('Permission denied')
    renderReport([])

    screen.getByText('Failed to load inventory report.')
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.queryByText('Total Inventory Value')).toBeNull()
  })
})
