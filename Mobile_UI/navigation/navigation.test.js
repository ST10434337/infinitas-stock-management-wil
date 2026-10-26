import { TouchableOpacity } from 'react-native'
import { act, screen, userEvent } from '@testing-library/react-native' // (Callstack, n.d.)
import { DrawerActions, NavigationContainer, createNavigationContainerRef } from '@react-navigation/native'
import DrawerNavigator from './DrawerNavigator'
import BottomNavigation from '../components/BottomNavigation'
import { createNavigation, renderWithProviders } from '../test/utils'

jest.mock('firebase/auth', () => ({ signOut: jest.fn() }))

// Every drawer screen is a stand-in, so these tests only depend on the navigation
jest.mock('../screens/HomeScreen', () => () => null)
jest.mock('../screens/CaptureScreen', () => () => null)
jest.mock('../screens/InventoryScreen', () => () => null)
jest.mock('../screens/OrdersScreen', () => () => null)
jest.mock('../screens/QuotationsScreen', () => () => null)
jest.mock('../screens/InvoicesScreen', () => () => null)
jest.mock('../screens/ExchangeRatesScreen', () => () => null)
jest.mock('../screens/ProductTraceabilityScreen', () => () => null)
jest.mock('../screens/ValuationReportScreen', () => () => null)
jest.mock('../screens/AnalyticsScreen', () => () => null)

// The pages each role may open, in the drawer's and the previous/next bar's own orders 
const DRAWER = {
  ADMIN: ['Home', 'Capture', 'Inventory', 'Orders', 'Quotations', 'Invoices', 'Exchange Rates', 'Product Traceability', 'Valuation Report', 'Analytics'],
  MANAGER: ['Home', 'Inventory', 'Orders', 'Quotations', 'Invoices', 'Exchange Rates', 'Product Traceability', 'Valuation Report', 'Analytics'],
  SALES_REP: ['Home', 'Inventory', 'Orders', 'Quotations', 'Invoices', 'Exchange Rates', 'Product Traceability', 'Valuation Report'],
  INVENTORY_CLERK: ['Home', 'Capture', 'Inventory', 'Product Traceability'],
  SUPPLIER_COORDINATOR: ['Home', 'Inventory', 'Product Traceability'],
}

const PAGE_ORDER = {
  ADMIN: ['Home', 'Capture', 'Inventory', 'Orders', 'Quotations', 'Invoices', 'Exchange Rates', 'Product Traceability', 'Analytics', 'Valuation Report'],
  MANAGER: ['Home', 'Inventory', 'Orders', 'Quotations', 'Invoices', 'Exchange Rates', 'Product Traceability', 'Analytics', 'Valuation Report'],
  SALES_REP: ['Home', 'Inventory', 'Orders', 'Quotations', 'Invoices', 'Exchange Rates', 'Product Traceability', 'Valuation Report'],
  INVENTORY_CLERK: ['Home', 'Capture', 'Inventory', 'Product Traceability'],
  SUPPLIER_COORDINATOR: ['Home', 'Inventory', 'Product Traceability'],
}

const ROLES = Object.keys(DRAWER)

// The drawer stays hidden from accessibility queries in Jest even when open, so its text is searched as well
const ALL = { includeHiddenElements: true }

// The drawer for a role, with every section opened so all its entries show (React Navigation, 2026)
async function renderDrawer(role) {
  const ref = createNavigationContainerRef()
  renderWithProviders(
    <NavigationContainer ref={ref}>
      <DrawerNavigator />
    </NavigationContainer>,
    { role },
  )
  await act(async () => { ref.dispatch(DrawerActions.openDrawer()) })
  const user = userEvent.setup()
  for (const title of ['FINANCIAL', 'TRACEABILITY', 'ANALYTICS']) {
    const header = screen.queryByText(title, ALL)
    if (header) await user.press(header)
  }
  return ref
}

describe('Drawer by role', () => {
  it.each(ROLES)('registers only the screens a %s may open', async (role) => {
    const ref = await renderDrawer(role)

    expect(ref.getRootState().routeNames).toEqual(DRAWER[role])
  })

  it.each(ROLES)('lists only the screens a %s may open in the menu', async (role) => {
    await renderDrawer(role)

    const allLabels = [...DRAWER.ADMIN, 'Management Data', 'Shipment Tracking', 'User Management', 'Roles']
    const shown = allLabels.filter((label) => screen.queryAllByText(label, ALL).length > 0)
    expect(shown.sort()).toEqual([...DRAWER[role]].sort())
  })
})

describe('Previous and next by role', () => {
  // Starts on the role's first page and presses next until it stops, collecting every page it moves to
  function walk(role) {
    const navigation = createNavigation()
    const visited = [PAGE_ORDER[role][0]]
    const { rerender } = renderWithProviders(<BottomNavigation navigation={navigation} currentScreen={visited[0]} />, { role })
    for (;;) {
      const [, next] = screen.UNSAFE_getAllByType(TouchableOpacity)
      navigation.navigate.mockClear()
      next.props.onPress()
      if (!navigation.navigate.mock.calls.length) return visited
      const page = navigation.navigate.mock.calls[0][0]
      visited.push(page)
      rerender(<BottomNavigation navigation={navigation} currentScreen={page} />)
    }
  }

  it.each(ROLES)('steps a %s through only the pages they may open', (role) => {
    expect(walk(role)).toEqual(PAGE_ORDER[role])
  })
})
/*
Callstack. n.d. Queries. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api/queries [Accessed 2 October 2026].
React Navigation. 2026. Navigation container. [Online]. Available at: https://reactnavigation.org/docs/navigation-container [Accessed 26 October 2026].
*/
