import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen, within } from '@testing-library/react'  // (Testing Library. 2025)
import userEvent from '@testing-library/user-event' // (Testing Library. 2023)
import { renderWithProviders } from '../../../test/utils'
import InventoryList from './InventoryList'

const PANADO_ID = '9b1d3f5a-7c8e-4a0b-9d2f-4b6c8e0a2f09'
const BETADINE_ID = '1c3e5a7b-9d0f-4b2c-8e4a-6c8e0a2b4d10'
const GLOVES_ID = '2d4f6b8c-0e1a-4c3d-9f5b-7d9f1b3c5e11'
const MAIN_STORE = { id: '6e8a0c2d-4f5b-4d7e-8a9c-1e3f5b7d9c06', name: 'Main Store' }
const COLD_ROOM = { id: '7f9b1d3e-5a6c-4e8f-9b0d-2f4a6c8e0d07', name: 'Cold Room' }

// An available batch that expires in 2027, so none of these products count as Expired
function batch(id: string, lotNumber: string, inventory: { location: typeof MAIN_STORE; quantity: number }[]) {
  return {
    id,
    batchNumber: `B-${lotNumber}`,
    lotNumber,
    status: 'AVAILABLE',
    expiryDate: '2027-06-30',
    quantityReceived: 50,
    purchasePrice: 20,
    landedCost: 25,
    receivedDate: '2026-07-01',
    inventory,
  }
}

// Listed out of name order, so the default A–Z sort has something to do
const PRODUCTS = [
  {
    id: PANADO_ID,
    name: 'Panado 500mg',
    sku: 'PAN-500',
    nappiCode: '704522001',
    category: 'Analgesics',
    unit: 'box',
    minimumStock: 20,
    active: true,
    manufacturer: { name: 'Adcock Ingram' },
    // Each location on its own is below the minimum of 20, but together they are above it
    productBatches: [
      batch('3b5d7f9a-1c2e-4a4b-9d6f-8b0c2e4a6f03', 'LOT-PAN-01', [
        { location: MAIN_STORE, quantity: 15 },
        { location: COLD_ROOM, quantity: 10 },
      ]),
    ],
  },
  {
    id: GLOVES_ID,
    name: 'Surgical Gloves (Medium)',
    sku: 'GLV-M',
    nappiCode: '718900003',
    category: 'PPE',
    unit: 'box',
    minimumStock: 50,
    active: true,
    manufacturer: { name: 'Ansell' },
    // Stock was received but has all been used
    productBatches: [batch('4c6e8a0b-2d3f-4b5c-8e7a-9c1d3f5b7a04', 'LOT-GLV-01', [{ location: MAIN_STORE, quantity: 0 }])],
  },
  {
    id: BETADINE_ID,
    name: 'Betadine Antiseptic Solution',
    sku: 'BET-100',
    nappiCode: '715432002',
    category: 'Antiseptics',
    unit: 'bottle',
    minimumStock: 10,
    active: true,
    manufacturer: { name: 'Mundipharma' },
    // Two batches of 5 add up to exactly the minimum of 10
    productBatches: [
      batch('5d7f9b1c-3e4a-4c6d-9f8b-0d2e4a6c8b05', 'LOT-BET-01', [{ location: MAIN_STORE, quantity: 5 }]),
      batch('8a0c2e4f-6b7d-4f9a-8c1e-3a5b7d9f1e08', 'LOT-BET-02', [{ location: COLD_ROOM, quantity: 5 }]),
    ],
  },
]

// Stand-in for what the useListProducts query returns
const mocks = vi.hoisted(() => ({
  listProducts: vi.fn(),
}))

vi.mock('@dataconnect/generated/react', () => ({
  useListProducts: () => mocks.listProducts(),
}))

// Product names in the order the table shows them
function productNames() {
  return screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.querySelector('td p')?.textContent)
}

// The table row for one product, so its status isn't confused with the filter options or footer (Testing Library. 2023)
function row(productName: string) {
  const tableRow = screen.getByText(productName).closest('tr')
  if (!tableRow) throw new Error(`No table row found for "${productName}"`)
  return within(tableRow)
}

// The "Showing X of Y items" text under the table
function footerText() {
  return screen.getByText(/^Showing/).textContent
}

beforeEach(() => {
  // Fake only Date, so user-event's timers still run normally
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 8, 27, 12, 0))
  mocks.listProducts.mockReset().mockReturnValue({ data: { products: PRODUCTS }, isLoading: false, error: null })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('InventoryList', () => {
  it('shows an error instead of an empty list when the products cannot be loaded', () => {
    mocks.listProducts.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Inactive users cannot list products.'),
    })

    renderWithProviders(<InventoryList />)

    screen.getByText('Failed to load inventory.')
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.queryByText('No inventory items match your search criteria.')).toBeNull()
  })

  it('adds up stock across locations and batches, and gives each product its stock status', () => {
    renderWithProviders(<InventoryList />)

    // 15 + 10 across two locations is above the minimum of 20
    row('Panado 500mg').getByText('25')
    row('Panado 500mg').getByText('In Stock')

    // 5 + 5 across two batches is exactly the minimum of 10
    row('Betadine Antiseptic Solution').getByText('10')
    row('Betadine Antiseptic Solution').getByText('Low Stock')

    row('Surgical Gloves (Medium)').getByText('0')
    row('Surgical Gloves (Medium)').getByText('Out of Stock')

    // The banner counts both the low stock and the out of stock product
    expect(screen.getByText(/are at low stock or out of stock/).textContent).toContain('2 items')
  })

  it.each([
    ['name', 'panado', 'Panado 500mg'],
    ['SKU, in any case', 'gLv-m', 'Surgical Gloves (Medium)'],
    ['part of the NAPPI code', '715432', 'Betadine Antiseptic Solution'],
  ])('finds a product by its %s', async (_field, search, productName) => {
    const user = userEvent.setup()
    renderWithProviders(<InventoryList />)

    await user.type(screen.getByPlaceholderText(/Search by name/), search)

    expect(productNames()).toEqual([productName])
    expect(footerText()).toBe('Showing 1 of 3 items')
  })// (Testing Library. 2023)

  it('says so when nothing matches the search', async () => {
    const user = userEvent.setup()
    renderWithProviders(<InventoryList />)

    await user.type(screen.getByPlaceholderText(/Search by name/), 'xyz')

    screen.getByText('No inventory items match your search criteria.')
    expect(footerText()).toBe('Showing 0 of 3 items')
  })

  it('narrows the list by stock status and by category', async () => {
    const user = userEvent.setup()
    renderWithProviders(<InventoryList />)
    const statusFilter = screen.getByDisplayValue('All Status')
    const categoryFilter = screen.getByDisplayValue('All Categories')

    await user.selectOptions(statusFilter, 'Out of Stock')
    expect(productNames()).toEqual(['Surgical Gloves (Medium)'])

    // The category options come from the products that were loaded
    await user.selectOptions(statusFilter, 'All')
    await user.selectOptions(categoryFilter, 'Analgesics')
    expect(productNames()).toEqual(['Panado 500mg'])
  })

  it('sorts by name by default, and by quantity when the Qty column is clicked', async () => {
    const user = userEvent.setup()
    renderWithProviders(<InventoryList />)

    expect(productNames()).toEqual(['Betadine Antiseptic Solution', 'Panado 500mg', 'Surgical Gloves (Medium)'])

    await user.click(screen.getByRole('button', { name: 'Qty' }))
    expect(productNames()).toEqual(['Surgical Gloves (Medium)', 'Betadine Antiseptic Solution', 'Panado 500mg'])

    // Clicking the same column again reverses the order (Testing Library. 2025)
    await user.click(screen.getByRole('button', { name: 'Qty' }))
    expect(productNames()).toEqual(['Panado 500mg', 'Betadine Antiseptic Solution', 'Surgical Gloves (Medium)'])
  })
})
// Everyone can look at inventory, but only admins and inventory clerks scan or add stock 
describe('InventoryList by role', () => {
  it.each([
    ['ADMIN', true],
    ['INVENTORY_CLERK', true],
    ['MANAGER', false],
    ['SALES_REP', false],
    ['SUPPLIER_COORDINATOR', false],
  ])('offers a %s Scan Barcode and Add Item: %s', (role, offered) => {
    renderWithProviders(<InventoryList />, { role })

    expect(!!screen.queryByRole('link', { name: /Scan Barcode/ })).toBe(offered)
    expect(!!screen.queryByRole('link', { name: /Add Item/ })).toBe(offered)
  })
})

/*
Testing Library. 2023. Introduction. [Online]. Available at: https://testing-library.com/docs/user-event/intro/ [Accessed 2 October 2026].
Testing Library. 2023. Querying Within Elements. [Online]. Available at: https://testing-library.com/docs/dom-testing-library/api-within/ [Accessed 2 October 2026].
Testing Library. 2023. Setup. [Online]. Available at: https://testing-library.com/docs/user-event/setup/ [Accessed 2 October 2026].
Testing Library. 2023. Utility APIs. [Online]. Available at: https://testing-library.com/docs/user-event/utility/ [Accessed 2 October 2026].
Testing Library. 2025. API. [Online]. Available at: https://testing-library.com/docs/react-testing-library/api/ [Accessed 2 October 2026].
Testing Library. 2025. Convenience APIs. [Online]. Available at: https://testing-library.com/docs/user-event/convenience/ [Accessed 2 October 2026].
*/