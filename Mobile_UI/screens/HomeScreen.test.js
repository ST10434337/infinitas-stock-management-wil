import { screen } from '@testing-library/react-native' // (Callstack, n.d.)
import HomeScreen from './HomeScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

// What each list returns, and whether Home asked for it, which depends on the role
const mockLists = {
  orders: [{ id: 'order-1', orderNumber: 'ORD-0001', status: 'PENDING', total: 230, createdAt: '2026-10-20T08:00:00Z', hospital: { name: 'Groote Schuur' } }],
  quotes: [{ id: 'quote-1', status: 'SENT' }],
  inventories: [{ quantity: 2, batch: { status: 'AVAILABLE', product: { minimumStock: 5 } } }],
  enabled: {},
}

jest.mock('@dataconnect/generated/react', () => ({
  useListOrders: (options) => {
    mockLists.enabled.orders = options?.enabled
    return { data: options?.enabled ? { orders: mockLists.orders } : undefined, isPending: !options?.enabled }
  },
  useListQuotes: (options) => {
    mockLists.enabled.quotes = options?.enabled
    return { data: options?.enabled ? { quotes: mockLists.quotes } : undefined, isPending: !options?.enabled }
  },
  useListInventory: () => ({ data: { inventories: mockLists.inventories }, isPending: false }),
}))

function renderHome(role) {
  mockLists.enabled = {}
  return renderWithProviders(<HomeScreen navigation={createNavigation()} />, { role })
}

// Which of the given texts are on the screen
function shown(texts) {
  return texts.filter((text) => screen.queryByText(text) !== null)
}

const CARDS = ['Pending Orders', 'Pending Quotations', 'Inventory Alerts']
const ACTIONS = ['Capture', 'New Order', 'New Quotation']

// Every role has Home, but only sees what it can open 
describe('HomeScreen by role', () => {
  it.each([
    ['ADMIN', CARDS, ACTIONS, true],
    ['MANAGER', CARDS, [], true],
    ['SALES_REP', CARDS, ['New Order', 'New Quotation'], true],
    ['INVENTORY_CLERK', ['Inventory Alerts'], ['Capture'], false],
    ['SUPPLIER_COORDINATOR', ['Inventory Alerts'], [], false],
  ])('shows a %s only their cards, quick actions and order list', (role, cards, actions, sales) => {
    renderHome(role)

    expect(shown(CARDS)).toEqual(cards)
    expect(shown(ACTIONS)).toEqual(actions)
    expect(screen.queryByText('QUICK ACTIONS') !== null).toBe(actions.length > 0)
    expect(screen.queryByText('Active Orders Workflow') !== null).toBe(sales)
    // Orders and quotations are never requested for a role the server would refuse them to
    expect(mockLists.enabled).toEqual({ orders: sales, quotes: sales })
  })

  it('shows no shipment figures or list, as Shipment Tracking was removed', () => {
    renderHome('ADMIN')

    expect(screen.queryByText(/Shipment/)).toBeNull()
  })
})
/*
Callstack. n.d. Queries. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api/queries [Accessed 2 October 2026].
*/
