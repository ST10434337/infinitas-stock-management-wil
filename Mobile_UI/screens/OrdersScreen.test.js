import { screen, userEvent, within } from '@testing-library/react-native'
import OrdersScreen from './OrdersScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

// What useListOrders returns, set by renderScreen for each test
const mockQuery = { current: { data: undefined, isPending: false, error: null } }

jest.mock('@dataconnect/generated/react', () => ({
  useListOrders: () => mockQuery.current,
}))

const SEARCH_PLACEHOLDER = 'Search by order number or hospital...'
const NO_MATCH = 'No orders match your search criteria.'

// One order as ListOrders returns it, where only the id, number, status and hospital matter here
function order({ id, orderNumber, status, hospital }) {
  return {
    id,
    orderNumber,
    status,
    contactPerson: null,
    salesRep: null,
    warehouse: null,
    deliveryDate: null,
    subtotal: 200,
    tax: 30,
    total: 230,
    notes: null,
    createdAt: '2026-09-20T08:00:00Z',
    hospital: { id: `hospital-${hospital}`, name: hospital },
    createdBy: { id: 'user-1', firstName: 'Anna', lastName: 'Smit' },
    salesRepUser: null,
    items: [],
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
  mockQuery.current = { data: { orders }, isPending: false, error: null }
  return renderWithProviders(<OrdersScreen navigation={createNavigation()} />)
}

// The order numbers on the cards, top to bottom
function shownOrderNumbers() {
  return screen.queryAllByText(/^ORD-/).map((text) => text.props.children)
}

// Active Orders then Total Orders, the only texts on the screen that are just a number
function summaryCounts() {
  return screen.getAllByText(/^\d+$/).map((count) => [count.props.children].flat().join(''))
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

  // Revenue and the Active Orders subtitle are a separate review, so only the two counts are checked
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
})
