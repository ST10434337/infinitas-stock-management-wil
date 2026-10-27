import { screen } from '@testing-library/react-native' // (Callstack, n.d.)
import ViewInventoryScreen from './ViewInventoryScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

const CAPE_TOWN_ID = 'c1d2e3f4-a5b6-4c7d-8e9f-0a1b2c3d4e51'
const JOHANNESBURG_ID = 'd2e3f4a5-b6c7-4d8e-9f0a-1b2c3d4e5f62'

// A batch of Panado as ListInventory returns it, with every optional field stored
const PANADO_BATCH = {
  id: 'e3f4a5b6-c7d8-4e9f-0a1b-2c3d4e5f6a73',
  batchNumber: 'PAN-2026-11',
  status: 'AVAILABLE',
  expiryDate: '2026-11-30',
  landedCost: 25.5,
  purchasePrice: 20,
  product: {
    id: 'product-panado',
    name: 'Panado 500mg',
    category: 'Analgesics',
    manufacturer: { name: 'Adcock Ingram' },
    nappiCode: '700100',
    sku: 'PAN-500',
    gtin: '6001111111111',
    description: 'Paracetamol tablets, 24 per box',
    minimumStock: 20,
  },
}

const BETADINE_BATCH = {
  ...PANADO_BATCH,
  id: 'f4a5b6c7-d8e9-4f0a-1b2c-3d4e5f6a7b84',
  batchNumber: 'BET-2026-12',
  product: { ...PANADO_BATCH.product, id: 'product-betadine', name: 'Betadine Solution', sku: 'BET-100' },
}

const CAPE_TOWN = { id: CAPE_TOWN_ID, name: 'Cape Town Warehouse' }
const JOHANNESBURG = { id: JOHANNESBURG_ID, name: 'Johannesburg Warehouse' }

// The same Panado batch at two warehouses, after another product at one of them, so neither id alone finds the right row
const ROWS = [
  { batch: BETADINE_BATCH, location: JOHANNESBURG, quantity: 60 },
  { batch: PANADO_BATCH, location: CAPE_TOWN, quantity: 40 },
  { batch: PANADO_BATCH, location: JOHANNESBURG, quantity: 15 },
]

// What useListInventory returns, set by renderScreen
const mockQuery = { current: undefined }

jest.mock('@dataconnect/generated/react', () => ({
  useListInventory: () => mockQuery.current,
}))

// Opens the details for one row, given only its batch id and location id as the Inventory list does (Callstack, n.d.)
function renderScreen({ rows = ROWS, batchId = PANADO_BATCH.id, locationId = CAPE_TOWN_ID } = {}) {
  mockQuery.current = { data: { inventories: rows }, isPending: false, error: null }
  return renderWithProviders(
    <ViewInventoryScreen navigation={createNavigation()} route={{ params: { batchId, locationId } }} />,
  )
}

// Every text line between the title and the Edit button in order, leaving out icon glyphs
function detailLines() {
  const lines = screen
    .queryAllByText(/./)
    .map((text) => [text.props.children].flat().join(''))
    .filter((line) => /[A-Za-z0-9]/.test(line))
  return lines.slice(lines.indexOf('Product Details') + 1, lines.indexOf('Edit'))
}

// The value shown under a label
function valueOf(label) {
  const lines = detailLines()
  return lines[lines.indexOf(label) + 1]
}

beforeEach(() => {
  // 15 Oct 2026, so expiry dates give the same status on every run (Jest, 2026)
  jest.useFakeTimers()
  jest.setSystemTime(new Date(2026, 9, 15, 12, 0))
})

afterEach(() => {
  jest.useRealTimers()
})

describe('ViewInventoryScreen', () => {
  it.each([
    ['Cape Town Warehouse', CAPE_TOWN_ID, '40'],
    ['Johannesburg Warehouse', JOHANNESBURG_ID, '15'],
  ])('shows the batch at %s when given its batch id and location id', (warehouse, locationId, quantity) => {
    renderScreen({ locationId })

    expect(detailLines()[0]).toBe('Panado 500mg')
    expect(valueOf('Warehouse')).toBe(warehouse)
    expect(valueOf('Quantity')).toBe(quantity)
  })

  it("shows the row's real values, with the landed cost as the unit price", () => {
    renderScreen()

    expect(detailLines()).toEqual([
      'Panado 500mg',
      'Available',
      'Product Information',
      'Category',
      'Analgesics',
      'Manufacturer',
      'Adcock Ingram',
      'NAPPI Code',
      '700100',
      'SKU',
      'PAN-500',
      'Barcode (GTIN)',
      '6001111111111',
      'Batch Number',
      'PAN-2026-11',
      'Warehouse',
      'Cape Town Warehouse',
      'Quantity',
      '40',
      'Minimum Stock',
      '20',
      'Unit Price',
      'R 25.50',
      'Expiry Date',
      '30 Nov 2026',
      'Description',
      'Paracetamol tablets, 24 per box',
    ])
  })

  // The other statuses are covered by the inventoryService tests, this only shows the screen uses that rule
  it('shows an AVAILABLE batch past its expiry date as Expired', () => {
    const expired = { ...PANADO_BATCH, expiryDate: '2026-10-14' }
    renderScreen({ rows: [{ batch: expired, location: CAPE_TOWN, quantity: 40 }] })

    expect(detailLines().slice(0, 2)).toEqual(['Panado 500mg', 'Expired'])
  })

  it('falls back to the purchase price, and shows N/A, Uncategorised and 0 for values that are not stored', () => {
    // Only the fields the schema requires
    const sparse = {
      id: PANADO_BATCH.id,
      batchNumber: 'GLV-2027-01',
      status: 'AVAILABLE',
      expiryDate: null,
      landedCost: null,
      purchasePrice: 20,
      product: {
        id: 'product-gloves',
        name: 'Surgical Gloves',
        category: null,
        manufacturer: { name: 'Ansell' },
        nappiCode: null,
        sku: 'GLV-M',
        gtin: null,
        description: null,
        minimumStock: null,
      },
    }
    renderScreen({ rows: [{ batch: sparse, location: CAPE_TOWN, quantity: 100 }] })

    expect(detailLines()).toEqual([
      'Surgical Gloves',
      'Available',
      'Product Information',
      'Category',
      'Uncategorised',
      'Manufacturer',
      'Ansell',
      'NAPPI Code',
      'N/A',
      'SKU',
      'GLV-M',
      'Barcode (GTIN)',
      'N/A',
      'Batch Number',
      'GLV-2027-01',
      'Warehouse',
      'Cape Town Warehouse',
      'Quantity',
      '100',
      'Minimum Stock',
      '0',
      'Unit Price',
      'R 20.00',
      'Expiry Date',
      'N/A',
      'Description',
      'N/A',
    ])
  })

  // The team removed Delete from mobile Product Details only, so Edit stays
  it('offers Edit but no Delete', () => {
    renderScreen()

    expect(screen.getByText('Edit')).toBeOnTheScreen()
    expect(screen.queryByText('Delete')).toBeNull()
  })
})
/*
Callstack. n.d. Queries. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api/queries [Accessed 2 October 2026].
Callstack. n.d. render function. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api/render [Accessed 2 October 2026].
Jest. 2026. Timer Mocks. [Online]. Available at: https://jestjs.io/docs/timer-mocks [Accessed 2 October 2026].
*/