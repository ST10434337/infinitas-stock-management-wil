import { screen, userEvent, within } from '@testing-library/react-native' // (Callstack, n.d.)
import InventoryScreen from './InventoryScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

// What useListInventory returns, set by renderScreen for each test
const mockQuery = { current: { data: undefined, isPending: false, error: null } }

jest.mock('@dataconnect/generated/react', () => ({ // (Jest, 2026)
  useListInventory: () => mockQuery.current,
}))

// Far from today either way, so the clock doesn't need faking
const IN_DATE = '2099-12-31'
const PAST_DATE = '2020-01-01'

// Gives every row its own batch id, SKU and batch number unless a test sets them
let nextId = 0

// One row as ListInventory returns it: a batch of a product at a location
function inventoryRow({
  name = 'Panado 500mg',
  sku = `SKU-${nextId + 1}`,
  nappiCode = null,
  gtin = null,
  category = 'Analgesics',
  minimumStock = 10,
  batchId = `batch-${nextId + 1}`,
  batchNumber = `B-${nextId + 1}`,
  status = 'AVAILABLE',
  expiryDate = IN_DATE,
  location = 'Main Store',
  locationId = `location-${location}`,
  quantity = 50,
} = {}) {
  nextId += 1
  return {
    batch: {
      id: batchId,
      batchNumber,
      status,
      expiryDate,
      landedCost: 12.5,
      purchasePrice: 10,
      product: {
        id: `product-${name}`,
        name,
        sku,
        nappiCode,
        gtin,
        category,
        minimumStock,
        manufacturer: { name: 'Adcock Ingram' },
      },
    },
    location: { id: locationId, name: location },
    quantity,
  }
}

// Renders the screen with these rows as the loaded inventory
function renderScreen(rows) {
  mockQuery.current = { data: { inventories: rows }, isPending: false, error: null }
  return renderWithProviders(<InventoryScreen navigation={createNavigation()} />)
}

// The text lines inside an element, leaving out icon glyphs
function textLines(element) {
  return within(element)
    .queryAllByText(/./)
    .map((text) => [text.props.children].flat().join(''))
    .filter((line) => /[A-Za-z0-9]/.test(line))
}

// Each card shown, in order, as "product · warehouse · status", read from the lines around its Manufacturer line
function cards() {
  const lines = textLines(screen.root)
  // A card's name and status come just before its Manufacturer line, and its warehouse just after
  return lines.flatMap((line, i) =>
    line.startsWith('Manufacturer: ')
      ? [`${lines[i - 2]} · ${lines[i + 1].replace('Warehouse: ', '')} · ${lines[i - 1]}`]
      : []
  )
}

// Just the product names of the cards shown
function cardNames() {
  return cards().map((card) => card.split(' · ')[0])
}

// The summary counts as shown, which are the only texts on the screen that are just a number
function summaryCounts() {
  return screen.getAllByText(/^[\d,]+$/).map((count) => [count.props.children].flat().join(''))
}

// Types into the search box like a user would
function searchFor(user, text) {
  return user.type(screen.getByPlaceholderText(/Search by name/), text)
}

// Opens a filter's pop-up ("Filter by status" or "Filter by category") and picks an option
async function chooseFilter(user, filter, option) {
  await user.press(screen.getByRole('button', { name: filter }))
  await user.press(screen.getByRole('button', { name: option }))
}

// Opens a filter's pop-up and lists its options (the only buttons without their own label)
async function filterOptions(user, filter) {
  await user.press(screen.getByRole('button', { name: filter }))
  return screen
    .getAllByRole('button')
    .filter((button) => !button.props.accessibilityLabel)
    .map((option) => textLines(option).join(' '))
}

// What a filter button currently says
function filterChoice(filter) {
  return textLines(screen.getByRole('button', { name: filter })).join(' ')
}

//  (Jest, 2026)
describe('InventoryScreen', () => {
  it('shows the status the inventory helper gives each row', () => {
    renderScreen([
      inventoryRow({ name: 'Panado 500mg', quantity: 50 }),
      inventoryRow({ name: 'Betadine Solution', quantity: 5 }),
      inventoryRow({ name: 'Surgical Gloves', status: 'RECALLED' }),
      inventoryRow({ name: 'Morphine 10mg', expiryDate: PAST_DATE }),
    ])

    expect(cards()).toEqual([
      'Panado 500mg · Main Store · In Stock',
      'Betadine Solution · Main Store · Low Stock',
      'Surgical Gloves · Main Store · Recalled',
      'Morphine 10mg · Main Store · Expired',
    ])
  })

  describe('search', () => {
    const rows = () => [
      inventoryRow({ name: 'Panado 500mg', sku: 'PAN-500', nappiCode: '700100', gtin: '6001111111111', batchNumber: 'B-1001' }),
      inventoryRow({ name: 'Betadine Solution', sku: 'BET-100', nappiCode: '715432', gtin: '6002222222222', batchNumber: 'B-2002' }),
      inventoryRow({ name: 'Surgical Gloves', sku: 'GLV-M', nappiCode: null, gtin: '6009876543210', batchNumber: 'X-77' }),
    ]

    it.each([
      ['name, in any case', 'PANADO', 'Panado 500mg'],
      ['SKU, in part', 'glv', 'Surgical Gloves'],
      ['NAPPI code', '715432', 'Betadine Solution'],
      ['barcode (GTIN)', '6009876543210', 'Surgical Gloves'],
      ['batch number', 'b-2002', 'Betadine Solution'],
      ['name, ignoring spaces around the search', '  betadine  ', 'Betadine Solution'],
    ])('finds a card by its %s', async (_case, search, productName) => {
      const user = userEvent.setup()
      renderScreen(rows())

      await searchFor(user, search)

      expect(cardNames()).toEqual([productName])
    })
  })

  describe('status filter', () => {
    const rows = () => [
      inventoryRow({ name: 'Panado 500mg', quantity: 50 }),
      inventoryRow({ name: 'Betadine Solution', quantity: 5 }),
      inventoryRow({ name: 'Surgical Gloves', quantity: 0 }),
      inventoryRow({ name: 'Morphine 10mg', expiryDate: PAST_DATE }),
      inventoryRow({ name: 'Coronary Stent', status: 'EXPIRED' }),
      // Plenty, a few and none left, so by quantity alone each would look like a stock level
      inventoryRow({ name: 'Wound Swabs', status: 'RECALLED', quantity: 50 }),
      inventoryRow({ name: 'Syringes 5ml', status: 'RESERVED', quantity: 5 }),
      inventoryRow({ name: 'Catheter', status: 'DISPATCHED', quantity: 0 }),
    ]

    it.each([
      ['In Stock', ['Panado 500mg']],
      ['Low Stock', ['Betadine Solution']],
      ['Out of Stock', ['Surgical Gloves']],
      ['Expired', ['Morphine 10mg', 'Coronary Stent']],
    ])('shows only %s cards, and never Recalled, Reserved or Dispatched ones', async (option, productNames) => {
      const user = userEvent.setup()
      renderScreen(rows())

      await chooseFilter(user, 'Filter by status', option)

      expect(cardNames()).toEqual(productNames)
      expect(filterChoice('Filter by status')).toBe(option)
    })

    it('brings every card back with All Status', async () => {
      const user = userEvent.setup()
      renderScreen(rows())
      expect(filterChoice('Filter by status')).toBe('All Status')

      await chooseFilter(user, 'Filter by status', 'Low Stock')
      await chooseFilter(user, 'Filter by status', 'All Status')

      expect(cardNames()).toHaveLength(8)
      expect(filterChoice('Filter by status')).toBe('All Status')
    })
  })

  describe('category filter', () => {
    // Out of order, with a spaces-padded duplicate and null, empty and spaces-only categories
    const rows = () => [
      inventoryRow({ name: 'Catheter', category: 'Cardiology' }),
      inventoryRow({ name: 'Panado 500mg', category: 'Analgesics' }),
      inventoryRow({ name: 'Betadine Solution', category: '  Antiseptics ' }),
      inventoryRow({ name: 'Surgical Gloves', category: null }),
      inventoryRow({ name: 'Wound Swabs', category: 'Antiseptics' }),
      inventoryRow({ name: 'Face Masks', category: '' }),
      inventoryRow({ name: 'Gauze', category: '   ' }),
    ]

    it('offers All Categories, then each category once from A to Z, then Uncategorised', async () => {
      const user = userEvent.setup()
      renderScreen(rows())

      expect(await filterOptions(user, 'Filter by category')).toEqual([
        'All Categories',
        'Analgesics',
        'Antiseptics',
        'Cardiology',
        'Uncategorised',
      ])
    })

    it('offers no Uncategorised option when every row has a category', async () => {
      const user = userEvent.setup()
      renderScreen(rows().filter((row) => row.batch.product.category?.trim()))

      expect(await filterOptions(user, 'Filter by category')).toEqual([
        'All Categories',
        'Analgesics',
        'Antiseptics',
        'Cardiology',
      ])
    })

    it.each([
      ['Antiseptics', ['Betadine Solution', 'Wound Swabs']],
      ['Uncategorised', ['Surgical Gloves', 'Face Masks', 'Gauze']],
    ])('shows only the %s cards, and All Categories brings the rest back', async (option, productNames) => {
      const user = userEvent.setup()
      renderScreen(rows())

      await chooseFilter(user, 'Filter by category', option)
      expect(cardNames()).toEqual(productNames)
      expect(filterChoice('Filter by category')).toBe(option)

      await chooseFilter(user, 'Filter by category', 'All Categories')
      expect(cardNames()).toHaveLength(7)
      expect(filterChoice('Filter by category')).toBe('All Categories')
    })
  })

  it('only shows cards matching the search, status and category together, keeping each as the others change', async () => {
    const user = userEvent.setup()
    renderScreen([
      inventoryRow({ name: 'Panado 500mg', category: 'Analgesics', quantity: 5, location: 'Main Store' }),
      inventoryRow({ name: 'Panado 500mg', category: 'Analgesics', quantity: 50, location: 'Clinic Store' }),
      inventoryRow({ name: 'Panado Syrup', category: 'Analgesics', quantity: 5 }),
      inventoryRow({ name: 'Panado Gel', category: 'Topicals', quantity: 5 }),
      inventoryRow({ name: 'Betadine Solution', category: 'Analgesics', quantity: 5 }),
    ])

    await searchFor(user, 'panado')
    expect(cardNames()).toEqual(['Panado 500mg', 'Panado 500mg', 'Panado Syrup', 'Panado Gel'])

    await chooseFilter(user, 'Filter by status', 'Low Stock')
    expect(cards()).toEqual([
      'Panado 500mg · Main Store · Low Stock',
      'Panado Syrup · Main Store · Low Stock',
      'Panado Gel · Main Store · Low Stock',
    ])

    await chooseFilter(user, 'Filter by category', 'Analgesics')
    expect(cards()).toEqual(['Panado 500mg · Main Store · Low Stock', 'Panado Syrup · Main Store · Low Stock'])
    expect(screen.getByPlaceholderText(/Search by name/).props.value).toBe('panado')
    expect(filterChoice('Filter by status')).toBe('Low Stock')
  })

  // Only checks the counts stay the same, not what they should be (that's a separate review) -> (Callstack, n.d.)
  it('keeps the summary counts for all stock while the search and filters narrow the cards', async () => {
    const user = userEvent.setup()
    renderScreen([
      inventoryRow({ name: 'Panado 500mg', category: 'Analgesics', quantity: 5, location: 'Main Store' }),
      inventoryRow({ name: 'Panado 500mg', category: 'Analgesics', quantity: 40, location: 'Clinic Store' }),
      inventoryRow({ name: 'Betadine Solution', category: 'Antiseptics', quantity: 3 }),
      inventoryRow({ name: 'Morphine 10mg', category: 'Analgesics', quantity: 20, expiryDate: PAST_DATE }),
      inventoryRow({ name: 'Surgical Gloves', category: null, quantity: 0, location: 'Theatre Store' }),
    ])
    const before = summaryCounts()

    await searchFor(user, 'panado')
    await chooseFilter(user, 'Filter by status', 'Low Stock')
    await chooseFilter(user, 'Filter by category', 'Analgesics')

    expect(cardNames()).toEqual(['Panado 500mg'])
    expect(summaryCounts()).toEqual(before)
  })

  describe('empty states', () => {
    it('says there is no inventory yet when there are no rows at all', () => {
      renderScreen([])

      screen.getByText('No inventory items yet.')
      expect(screen.queryByText('No inventory items match your search criteria.')).toBeNull()
    })

    it('says nothing matches when the search leaves no cards', async () => {
      const user = userEvent.setup()
      renderScreen([inventoryRow({ name: 'Panado 500mg' })])

      await searchFor(user, 'xyz')

      expect(cards()).toEqual([])
      screen.getByText('No inventory items match your search criteria.')
      expect(screen.queryByText('No inventory items yet.')).toBeNull()
    })
  })

  describe('row identity', () => {
    // Puts console.error back after each test spies on it for React's duplicate key warning
    afterEach(() => {
      jest.restoreAllMocks()
    })

    it.each([
      [
        'the same batch at two warehouses',
        [
          { batchId: 'batch-1', batchNumber: 'B-100', location: 'Main Store' },
          { batchId: 'batch-1', batchNumber: 'B-100', location: 'Clinic Store' },
        ],
      ],
      [
        // Batch numbers aren't unique, so this only works if the ids are used when they're there
        'two batches sharing a batch number at the same warehouse',
        [
          { name: 'Panado 500mg', batchId: 'batch-2', batchNumber: 'B-200' },
          { name: 'Betadine Solution', batchId: 'batch-3', batchNumber: 'B-200' },
        ],
      ],
      [
        'rows without ids, told apart by batch number and warehouse',
        [
          { batchId: null, locationId: null, batchNumber: 'B-300', location: 'Main Store' },
          { batchId: null, locationId: null, batchNumber: 'B-300', location: 'Clinic Store' },
        ],
      ],
    ])('shows both cards for %s without a duplicate key warning', (_case, rowValues) => {
      const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})

      renderScreen(rowValues.map((values) => inventoryRow(values)))

      expect(cards()).toHaveLength(2)
      expect(consoleError.mock.calls.flat().join('\n')).not.toMatch(/same key/)
    })
  })

  it("opens View Details with only the card's batch id and location id", async () => {
    const user = userEvent.setup()
    const navigation = createNavigation()
    mockQuery.current = {
      data: {
        inventories: [
          inventoryRow({ batchId: 'batch-1', location: 'Main Store' }),
          inventoryRow({ batchId: 'batch-1', location: 'Clinic Store' }),
        ],
      },
      isPending: false,
      error: null,
    }
    renderWithProviders(<InventoryScreen navigation={navigation} />)

    await user.press(screen.getAllByText('View Details')[1])

    expect(navigation.navigate).toHaveBeenCalledWith('View Inventory', { batchId: 'batch-1', locationId: 'location-Clinic Store' })
  })
})
// Everyone can look at stock, but only admins and inventory clerks add it 
describe('InventoryScreen by role', () => {
  it.each([
    ['ADMIN', true],
    ['INVENTORY_CLERK', true],
    ['MANAGER', false],
    ['SALES_REP', false],
    ['SUPPLIER_COORDINATOR', false],
  ])('offers a %s Add Inventory Item: %s', (role, offered) => {
    mockQuery.current = { data: { inventories: [] }, isPending: false, error: null }
    renderWithProviders(<InventoryScreen navigation={createNavigation()} />, { role })

    expect(screen.queryByText('Add Inventory Item') !== null).toBe(offered)
  })
})
/*
Jest. 2026. Expect. [Online]. Available at: https://jestjs.io/docs/expect [Accessed 2 October 2026].
Jest. 2026. Globals. [Online]. Available at: https://jestjs.io/docs/api [Accessed 2 October 2026].
Jest. 2026. Mock Functions. [Online]. Available at: https://jestjs.io/docs/mock-function-api [Accessed 2 October 2026].
Callstack. n.d. Queries. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api/queries [Accessed 2 October 2026].
Callstack. n.d. User Event interactions. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api/events/user-event [Accessed 2 October 2026].
*/