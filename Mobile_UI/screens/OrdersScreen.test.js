import { RefreshControl, StyleSheet } from 'react-native'
import { act, screen, userEvent, within } from '@testing-library/react-native' // (Callstack, n.d.)
import OrdersScreen from './OrdersScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

// What useListOrders returns, set by renderScreen for each test (Jest, 2026)
const mockQuery = { current: { data: undefined, isPending: false, error: null } }
const mockRefetch = jest.fn()
// The read made straight from the server before the list is refetched
const mockListOrders = jest.fn()

jest.mock('@dataconnect/generated/react', () => ({
  useListOrders: () => mockQuery.current,
}))

jest.mock('@dataconnect/generated', () => ({
  listOrders: (...args) => mockListOrders(...args),
}))

// Jest can't load Firebase's ESM build, so only the one value the screen uses is supplied (Firebase, n.d.)
jest.mock('firebase/data-connect', () => ({ QueryFetchPolicy: { SERVER_ONLY: 'SERVER_ONLY' } }))

// React Navigation tells a screen it has come into view through addListener('focus'), which createNavigation doesn't have
// The screen's focus listener is kept so a test can bring the screen into view
let focusListener

function createScreenNavigation() {
  return {
    ...createNavigation(),
    addListener: jest.fn((event, listener) => {
      if (event === 'focus') focusListener = listener
      return jest.fn()
    }),
  }
}

beforeEach(() => {
  focusListener = undefined
  mockRefetch.mockReset().mockResolvedValue({})
  mockListOrders.mockReset().mockResolvedValue({ data: { orders: [] } })
})

afterEach(() => {
  jest.restoreAllMocks()
})

const SEARCH_PLACEHOLDER = 'Search by order number or hospital...'
const NO_MATCH = 'No orders match your search criteria.'

// One order as ListOrders returns it, where the search and filter tests only need the id, number, status and hospital
// items is the quantity on each of the order's lines
function order({ id, orderNumber, status, hospital, items = [], salesRep = null, salesRepUser = null, total = 230 }) {
  return {
    id,
    orderNumber,
    status,
    contactPerson: null,
    salesRep,
    warehouse: null,
    deliveryDate: null,
    subtotal: 200,
    tax: 30,
    total,
    notes: null,
    createdAt: '2026-09-20T08:00:00Z',
    hospital: { id: `hospital-${hospital}`, name: hospital },
    // Whoever created the order, who is not its sales rep
    createdBy: { id: 'user-1', firstName: 'Anna', lastName: 'Smit' },
    salesRepUser,
    items: items.map((quantity) => ({ quantity })),
  }
}

// In the order ListOrders returned them (not by number), with two delivered orders and two at Tygerberg
const ORDERS = [
  order({ id: '1b3d5f7a-9c0e-4a2b-8d4f-6b8d0f2a4c51', orderNumber: 'ORD-2026-0103', status: 'PENDING', hospital: 'Tygerberg Hospital' }),
  order({ id: '2c4e6a8b-0d1f-4b3c-9e5a-7c9e1a3b5d52', orderNumber: 'ORD-2026-0101', status: 'CONFIRMED', hospital: 'Groote Schuur Hospital' }),
  order({ id: '3d5f7b9c-1e2a-4c4d-8f6b-8d0f2b4c6e53', orderNumber: 'ORD-2026-0106', status: 'DELIVERED', hospital: 'Groote Schuur Hospital' }),
  order({ id: '4e6a8c0d-2f3b-4d5e-9a7c-9e1a3c5d7f54', orderNumber: 'ORD-2026-0105', status: 'SHIPPED', hospital: 'Chris Hani Baragwanath Hospital' }),
  order({ id: '5f7b9d1e-3a4c-4e6f-8b8d-0f2b4d6e8a55', orderNumber: 'ORD-2026-0102', status: 'DELIVERED', hospital: 'Tygerberg Hospital' }),
  order({ id: '6a8c0e2f-4b5d-4f7a-8c9e-1a3c5e7f9b56', orderNumber: 'ORD-2026-0104', status: 'CANCELLED', hospital: 'Steve Biko Academic Hospital' }),
]
const ALL_ORDER_NUMBERS = ORDERS.map((o) => o.orderNumber)

// Renders the screen with these orders as the loaded list
function renderScreen(orders = ORDERS) {
  mockQuery.current = { data: { orders }, isPending: false, error: null, refetch: mockRefetch }
  const navigation = createScreenNavigation()
  return { navigation, ...renderWithProviders(<OrdersScreen navigation={navigation} />) }
}

// The order numbers on the cards, top to bottom
function shownOrderNumbers() {
  return screen.queryAllByText(/^ORD-/).map((text) => text.props.children)
}

// Active Orders then Total Orders, the only texts on the screen that are just a number
function summaryCounts() {
  return screen.getAllByText(/^\d+$/).map((count) => [count.props.children].flat().join(''))
}

function textOf(element) {
  return [element.props.children].flat().join('')
}

// Every text line on the screen in order, leaving out icon glyphs
function textLines() {
  return screen
    .queryAllByText(/./)
    .map(textOf)
    .filter((line) => /[A-Za-z0-9—]/.test(line))
}

// The lines on an order's card, from its order number down to View Details
function cardLines(orderNumber) {
  const lines = textLines()
  const start = lines.indexOf(orderNumber)
  return lines.slice(start, lines.indexOf('View Details', start))
}

// A summary card's figure and description, the two lines under its title
function summaryCard(title) {
  const lines = textLines()
  const start = lines.indexOf(title) + 1
  return lines.slice(start, start + 2)
}

// The colour behind a status badge's text
function badgeColour(status) {
  let element = screen.getByText(status).parent
  while (element && !StyleSheet.flatten(element.props.style)?.backgroundColor) element = element.parent
  return StyleSheet.flatten(element.props.style).backgroundColor
}

describe('OrdersScreen', () => {
  describe('search', () => {
    it('finds an order by its real order number, in full or in part, in any case and ignoring spaces around the search', async () => {
      const user = userEvent.setup()
      renderScreen()
      const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)

      await user.type(search, 'ORD-2026-0105')
      expect(shownOrderNumbers()).toEqual(['ORD-2026-0105'])

      await user.clear(search)
      await user.type(search, '0105')
      expect(shownOrderNumbers()).toEqual(['ORD-2026-0105'])

      await user.clear(search)
      await user.type(search, '  ord-2026-0105  ')
      expect(shownOrderNumbers()).toEqual(['ORD-2026-0105'])

      // Spaces alone are no search, so every order shows in its original order
      await user.clear(search)
      await user.type(search, '   ')
      expect(shownOrderNumbers()).toEqual(ALL_ORDER_NUMBERS)
    })

    it('finds orders by part of the hospital name, in any case', async () => {
      const user = userEvent.setup()
      renderScreen()
      const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)

      await user.type(search, 'groote')
      expect(shownOrderNumbers()).toEqual(['ORD-2026-0101', 'ORD-2026-0106'])

      await user.clear(search)
      await user.type(search, 'TYGERBERG')
      expect(shownOrderNumbers()).toEqual(['ORD-2026-0103', 'ORD-2026-0102'])
    })
  })

  describe('status filter', () => {
    it('offers All Status and the five real order statuses', async () => {
      const user = userEvent.setup()
      renderScreen()

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))

      // The options are the only buttons without their own label
      const options = screen.getAllByRole('button').filter((button) => !button.props.accessibilityLabel)
      expect(options.map((option) => within(option).getByText(/\w/).props.children)).toEqual([
        'All Status',
        'Pending',
        'Confirmed',
        'Shipped',
        'Delivered',
        'Cancelled',
      ])
    })

    it.each([
      ['Pending', ['ORD-2026-0103']],
      ['Confirmed', ['ORD-2026-0101']],
      ['Shipped', ['ORD-2026-0105']],
      ['Delivered', ['ORD-2026-0106', 'ORD-2026-0102']],
      ['Cancelled', ['ORD-2026-0104']],
    ])('shows only %s orders, in their original order', async (status, orderNumbers) => {
      const user = userEvent.setup()
      renderScreen()

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))
      await user.press(screen.getByRole('button', { name: status }))

      expect(shownOrderNumbers()).toEqual(orderNumbers)
      within(screen.getByRole('button', { name: 'Filter by status' })).getByText(status)
    })

    it('brings back every order in its original order with All Status', async () => {
      const user = userEvent.setup()
      renderScreen()
      within(screen.getByRole('button', { name: 'Filter by status' })).getByText('All Status')

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))
      await user.press(screen.getByRole('button', { name: 'Delivered' }))
      expect(shownOrderNumbers()).toEqual(['ORD-2026-0106', 'ORD-2026-0102'])

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))
      await user.press(screen.getByRole('button', { name: 'All Status' }))
      expect(shownOrderNumbers()).toEqual(ALL_ORDER_NUMBERS)
      within(screen.getByRole('button', { name: 'Filter by status' })).getByText('All Status')
    })
  })

  it('only shows orders matching both the search and the status', async () => {
    const user = userEvent.setup()
    renderScreen()

    await user.type(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), 'tygerberg')
    expect(shownOrderNumbers()).toEqual(['ORD-2026-0103', 'ORD-2026-0102'])

    // Delivered alone would also show the Groote Schuur order
    await user.press(screen.getByRole('button', { name: 'Filter by status' }))
    await user.press(screen.getByRole('button', { name: 'Delivered' }))
    expect(shownOrderNumbers()).toEqual(['ORD-2026-0102'])
  })

  it('keeps the status when the search changes, and the search when the status changes', async () => {
    const user = userEvent.setup()
    renderScreen()
    const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)

    await user.press(screen.getByRole('button', { name: 'Filter by status' }))
    await user.press(screen.getByRole('button', { name: 'Delivered' }))
    expect(shownOrderNumbers()).toEqual(['ORD-2026-0106', 'ORD-2026-0102'])

    await user.type(search, 'groote')
    expect(shownOrderNumbers()).toEqual(['ORD-2026-0106'])
    within(screen.getByRole('button', { name: 'Filter by status' })).getByText('Delivered')

    await user.press(screen.getByRole('button', { name: 'Filter by status' }))
    await user.press(screen.getByRole('button', { name: 'Confirmed' }))
    expect(shownOrderNumbers()).toEqual(['ORD-2026-0101'])
    expect(search.props.value).toBe('groote')
  })

  describe('no results', () => {
    it('says nothing matches only while orders exist but none match the search and status', async () => {
      const user = userEvent.setup()
      renderScreen()
      const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)
      expect(screen.queryByText(NO_MATCH)).toBeNull()

      await user.type(search, 'zzz')
      expect(shownOrderNumbers()).toEqual([])
      screen.getByText(NO_MATCH)

      await user.clear(search)
      await user.type(search, 'tygerberg')
      expect(shownOrderNumbers()).toEqual(['ORD-2026-0103', 'ORD-2026-0102'])
      expect(screen.queryByText(NO_MATCH)).toBeNull()

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))
      await user.press(screen.getByRole('button', { name: 'Shipped' }))
      expect(shownOrderNumbers()).toEqual([])
      screen.getByText(NO_MATCH)

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))
      await user.press(screen.getByRole('button', { name: 'Pending' }))
      expect(shownOrderNumbers()).toEqual(['ORD-2026-0103'])
      expect(screen.queryByText(NO_MATCH)).toBeNull()
    })

    // What an empty list should show is a separate review, this only keeps the no-match message out of it
    it("doesn't say nothing matches when there are no orders at all", () => {
      renderScreen([])

      expect(screen.queryByText(NO_MATCH)).toBeNull()
    })
  })

  // Revenue and the card descriptions are checked in the summary cards test, so only the two counts are checked here
  it('keeps Active Orders and Total Orders for every order while the search and status narrow the cards', async () => {
    const user = userEvent.setup()
    renderScreen()
    // Pending, Confirmed and Shipped orders are active
    expect(summaryCounts()).toEqual(['3', '6'])

    await user.type(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), 'tygerberg')
    await user.press(screen.getByRole('button', { name: 'Filter by status' }))
    await user.press(screen.getByRole('button', { name: 'Delivered' }))

    expect(shownOrderNumbers()).toEqual(['ORD-2026-0102'])
    expect(summaryCounts()).toEqual(['3', '6'])
  })

  it('values Revenue from delivered orders only, and describes what each summary card counts', () => {
    // Each of the six orders totals R 230, two of them delivered
    renderScreen()

    expect(summaryCard('Active Orders')).toEqual(['3', 'Pending • Confirmed • Shipped'])
    expect(summaryCard('Revenue')).toEqual(['R 460.00', 'Delivered Orders'])
    expect(summaryCard('Total Orders')).toEqual(['6', 'All orders'])
  })

  describe('order cards', () => {
    const hospital = 'Tygerberg Hospital'

    it("counts an order's lines and the units on them", () => {
      renderScreen([
        order({ id: 'order-1', orderNumber: 'ORD-2026-0201', status: 'PENDING', hospital, items: [4, 8] }),
        order({ id: 'order-2', orderNumber: 'ORD-2026-0202', status: 'PENDING', hospital, items: [1] }),
        order({ id: 'order-3', orderNumber: 'ORD-2026-0203', status: 'PENDING', hospital, items: [] }),
      ])

      // 4 + 8 units on two lines
      expect(cardLines('ORD-2026-0201')).toContain('2 line items · 12 units')
      expect(cardLines('ORD-2026-0202')).toContain('1 line item · 1 unit')
      expect(cardLines('ORD-2026-0203')).toContain('0 line items · 0 units')
    })

    it("shows the linked rep's current name, then the name saved on the order, but never whoever created it", () => {
      renderScreen([
        // The saved name is out of date, so the linked rep's current name is shown instead
        order({
          id: 'order-1',
          orderNumber: 'ORD-2026-0201',
          status: 'PENDING',
          hospital,
          salesRep: 'Thandi N.',
          salesRepUser: { id: 'rep-1', firstName: 'Thandi', lastName: 'Nkosi' },
        }),
        // An older order with only a saved name
        order({ id: 'order-2', orderNumber: 'ORD-2026-0202', status: 'PENDING', hospital, salesRep: 'Old Rep Name' }),
        // No rep at all, and Anna Smit only created it
        order({ id: 'order-3', orderNumber: 'ORD-2026-0203', status: 'PENDING', hospital }),
      ])

      expect(cardLines('ORD-2026-0201')).toContain('Thandi Nkosi')
      expect(cardLines('ORD-2026-0202')).toContain('Old Rep Name')
      expect(cardLines('ORD-2026-0203')).toContain('—')
      expect(screen.queryByText('Anna Smit')).toBeNull()
    })

    it('shows each total in rand with two decimals', () => {
      renderScreen([
        order({ id: 'order-1', orderNumber: 'ORD-2026-0201', status: 'PENDING', hospital, total: 230 }),
        order({ id: 'order-2', orderNumber: 'ORD-2026-0202', status: 'PENDING', hospital, total: 1234.5 }),
        order({ id: 'order-3', orderNumber: 'ORD-2026-0203', status: 'PENDING', hospital, total: 0 }),
      ])

      expect(cardLines('ORD-2026-0201')).toContain('R 230.00')
      expect(cardLines('ORD-2026-0202')).toContain('R 1234.50')
      expect(cardLines('ORD-2026-0203')).toContain('R 0.00')
    })

    it("opens Order Details with the id of the order whose View Details was pressed", async () => {
      const user = userEvent.setup()
      const { navigation } = renderScreen()

      // The second card, so a list that always opened the first order would be caught
      await user.press(screen.getAllByText('View Details')[1])

      // Only the id, so Order Details reads the order itself rather than the card's reshaped copy
      expect(navigation.navigate).toHaveBeenCalledWith('Order Details', { orderId: ORDERS[1].id })
    })

    // Confirmed and Cancelled orders used to be grey, so they looked like Pending ones
    it('gives each status its own badge colour', () => {
      renderScreen([
        order({ id: 'order-1', orderNumber: 'ORD-2026-0201', status: 'PENDING', hospital }),
        order({ id: 'order-2', orderNumber: 'ORD-2026-0202', status: 'CONFIRMED', hospital }),
        order({ id: 'order-3', orderNumber: 'ORD-2026-0203', status: 'SHIPPED', hospital }),
        order({ id: 'order-4', orderNumber: 'ORD-2026-0204', status: 'DELIVERED', hospital }),
        order({ id: 'order-5', orderNumber: 'ORD-2026-0205', status: 'CANCELLED', hospital }),
      ])

      expect(['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map(badgeColour)).toEqual([
        // Grey
        '#6B7280',
        // Amber
        '#F59E0B',
        // Blue
        '#2563EB',
        // Green
        '#16A34A',
        // Red
        '#D32F2F',
      ])
    })
  })

  // Data Connect hands back its first copy of the list on every refetch, so the list is read from the server first
  describe('reloading', () => {
    function expectFreshReload() {
      expect(mockListOrders).toHaveBeenCalledTimes(1)
      expect(mockListOrders).toHaveBeenCalledWith({ fetchPolicy: 'SERVER_ONLY' })
      expect(mockRefetch).toHaveBeenCalledTimes(1)
      // The refetch only picks up the new list once the server read has replaced the earlier copy
      expect(mockListOrders.mock.invocationCallOrder[0]).toBeLessThan(mockRefetch.mock.invocationCallOrder[0])
    }

    it('reads a fresh list from the server, then refetches, whenever the screen comes into view', async () => {
      renderScreen()

      // e.g. coming back from New Order, as the screen stays open underneath it
      await act(async () => focusListener())

      expectFreshReload()
    })

    it('reloads the same way when the list is pulled down', async () => {
      renderScreen()

      await act(async () => screen.UNSAFE_getByType(RefreshControl).props.onRefresh())

      expectFreshReload()
    })

    it('keeps the orders on screen and logs the error when a reload fails', async () => {
      const reloadError = new Error('Failed to fetch')
      mockListOrders.mockRejectedValueOnce(reloadError)
      const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
      renderScreen()

      await act(async () => focusListener())

      expect(consoleError).toHaveBeenCalledWith(expect.any(String), reloadError)
      expect(shownOrderNumbers()).toEqual(ALL_ORDER_NUMBERS)
    })
  })
})
// Managers look at orders, while admins and sales reps also create them 
describe('OrdersScreen by role', () => {
  it.each([
    ['ADMIN', true],
    ['SALES_REP', true],
    ['MANAGER', false],
  ])('offers a %s Add New Order: %s', (role, offered) => {
    mockQuery.current = { data: { orders: ORDERS }, isPending: false, error: null, refetch: mockRefetch }
    renderWithProviders(<OrdersScreen navigation={createScreenNavigation()} />, { role })

    expect(screen.queryByText('Add New Order') !== null).toBe(offered)
  })
})
/*
Callstack. n.d. Queries. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api/queries [Accessed 2 October 2026].
Jest. 2026. Mock Functions. [Online]. Available at: https://jestjs.io/docs/mock-function-api [Accessed 2 October 2026].
Firebase. n.d. Use generated web SDKs. [Online]. Available at: https://firebase.google.com/docs/sql-connect/web-sdk [Accessed 2 October 2026].
*/