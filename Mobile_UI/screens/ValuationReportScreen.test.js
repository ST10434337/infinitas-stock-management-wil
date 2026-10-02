import { screen } from '@testing-library/react-native' // (Callstack, n.d.)
import ValuationReportScreen from './ValuationReportScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

// What useListInventory returns, set by renderScreen for each test (Jest, 2026)
const mockQuery = { current: { data: undefined, isPending: false, error: null } }

jest.mock('@dataconnect/generated/react', () => ({
  useListInventory: () => mockQuery.current,
}))

// Far from today either way, so the clock doesn't need faking
const IN_DATE = '2099-12-31'
const PAST_DATE = '2020-01-01'

// One inventory row as ListInventory returns it, where the batch was received with far more than is left
// Whole-rand prices and totals under R 1 000 keep the amounts the same in any device language
function inventoryRow({
  name,
  quantity,
  batchNumber,
  status = 'AVAILABLE',
  expiryDate = IN_DATE,
  landedCost = 25,
  purchasePrice = 20,
}) {
  return {
    batch: {
      id: `batch-${batchNumber}`,
      batchNumber,
      status,
      expiryDate,
      quantityReceived: 500,
      landedCost,
      purchasePrice,
      product: { id: `product-${name}`, name },
    },
    location: { id: 'location-main-store', name: 'Main Store' },
    quantity,
  }
}

// Renders the screen with these rows as the loaded inventory
function renderScreen(rows) {
  mockQuery.current = { data: { inventories: rows }, isPending: false, error: null }
  return renderWithProviders(<ValuationReportScreen navigation={createNavigation()} />)
}

// Every text line on the screen in order, leaving out icon glyphs
function textLines() {
  return screen
    .queryAllByText(/./)
    .map((text) => [text.props.children].flat().join(''))
    .filter((line) => /[A-Za-z0-9]/.test(line))
}

// Each card's lines, from the product name before its Quantity line to its Total Value line
function cards() {
  const lines = textLines()
  return lines.flatMap((line, i) => (line.startsWith('Quantity: ') ? [lines.slice(i - 2, i + 3)] : []))
}

// The figure under the Total Inventory Value heading
function totalValue() {
  const lines = textLines()
  return lines[lines.indexOf('Total Inventory Value') + 1]
}

describe('ValuationReportScreen', () => {
  it('values usable stock at its remaining quantity × landed cost and adds it to the total', () => {
    // Each batch was received with 500 and has a purchase price of R 20, neither of which is used here
    renderScreen([
      inventoryRow({ name: 'Panado 500mg', quantity: 10, batchNumber: 'B-001' }),
      inventoryRow({ name: 'Betadine', quantity: 4, batchNumber: 'B-002', landedCost: 30 }),
    ])

    expect(cards()).toEqual([
      ['Panado 500mg', 'Status: Available', 'Quantity: 10', 'Unit Cost: R 25', 'Total Value: R 250'],
      ['Betadine', 'Status: Available', 'Quantity: 4', 'Unit Cost: R 30', 'Total Value: R 120'],
    ])
    // 250 + 120
    expect(totalValue()).toBe('R 370')
  })

  it('values a batch with no landed cost at its purchase price', () => {
    // Stock added through Add Inventory is saved with a purchase price but no landed cost
    renderScreen([
      inventoryRow({ name: 'Panado 500mg', quantity: 5, batchNumber: 'B-001', landedCost: null }),
      inventoryRow({ name: 'Betadine', quantity: 4, batchNumber: 'B-002', landedCost: 30 }),
    ])

    expect(cards()).toEqual([
      ['Panado 500mg', 'Status: Available', 'Quantity: 5', 'Unit Cost: R 20', 'Total Value: R 100'],
      ['Betadine', 'Status: Available', 'Quantity: 4', 'Unit Cost: R 30', 'Total Value: R 120'],
    ])
    // 100 + 120
    expect(totalValue()).toBe('R 220')
  })

  it('leaves expired and recalled stock out of the total, listing it after the valued stock as not valued', () => {
    renderScreen([
      // Loaded first, but listed after the valued stock
      inventoryRow({ name: 'Morphine 10mg', quantity: 6, batchNumber: 'B-001', status: 'RECALLED', landedCost: 50 }),
      inventoryRow({ name: 'Panado 500mg', quantity: 10, batchNumber: 'B-002' }),
      // Still AVAILABLE, but past its expiry date
      inventoryRow({ name: 'Betadine', quantity: 8, batchNumber: 'B-003', expiryDate: PAST_DATE, landedCost: 15 }),
    ])

    // Only the Panado is worth anything, so the recalled and expired stock adds nothing
    expect(totalValue()).toBe('R 250')
    expect(cards()).toEqual([
      ['Panado 500mg', 'Status: Available', 'Quantity: 10', 'Unit Cost: R 25', 'Total Value: R 250'],
      ['Morphine 10mg', 'Status: Recalled', 'Quantity: 6', 'Unit Cost: R 50', 'Total Value: Not valued'],
      ['Betadine', 'Status: Expired', 'Quantity: 8', 'Unit Cost: R 15', 'Total Value: Not valued'],
    ])
  })

  it('hides rows with no stock left, which add nothing to the total', () => {
    renderScreen([
      inventoryRow({ name: 'Panado 500mg', quantity: 10, batchNumber: 'B-001' }),
      inventoryRow({ name: 'Betadine', quantity: 0, batchNumber: 'B-002', landedCost: 30 }),
    ])

    expect(cards()).toEqual([
      ['Panado 500mg', 'Status: Available', 'Quantity: 10', 'Unit Cost: R 25', 'Total Value: R 250'],
    ])
    expect(totalValue()).toBe('R 250')
  })
})
/*
Callstack. n.d. Queries. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api/queries [Accessed 2 October 2026].
Jest. 2026. Mock Functions. [Online]. Available at: https://jestjs.io/docs/mock-function-api [Accessed 2 October 2026].
*/