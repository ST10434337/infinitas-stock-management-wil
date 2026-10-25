import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act, render, screen } from '@testing-library/react' // (Testing Library. 2025).
import { RouterProvider } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { router } from './routes'
import { createTestQueryClient } from '../../test/utils'

const PRODUCT_ID = '9b1d3f5a-7c8e-4a0b-9d2f-4b6c8e0a2f09'

// The user Firebase reports as signed in, or null when nobody is, and the app's auth listener
const auth = vi.hoisted(() => ({
  currentUser: null as { uid: string } | null,
  listener: null as ((user: unknown) => void) | null,
}))

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (_auth: unknown, callback: (user: unknown) => void) => {
    auth.listener = callback
    callback(auth.currentUser)
    return () => {}
  },
}))

const getCurrentUser = vi.hoisted(() => vi.fn())
vi.mock('@dataconnect/generated', () => ({ getCurrentUser }))

// Every page is a stand-in that shows its name, so these tests only depend on the routing
const page = vi.hoisted(() => (name: string) => ({ default: () => `${name} page` }))

vi.mock('./components/Layout', async () => ({ default: (await import('react-router')).Outlet }))
vi.mock('./components/Login', () => page('Login'))
vi.mock('./components/Dashboard', () => page('Dashboard'))
vi.mock('./components/InventoryList', () => page('Inventory List'))
vi.mock('./components/InventoryDetails', () => page('Inventory Details'))
vi.mock('./components/AddInventory', () => page('Add Inventory'))
vi.mock('./components/BarcodeScan', () => page('Barcode Scan'))
vi.mock('./components/OrdersList', () => page('Orders List'))
vi.mock('./components/CreateOrder', () => page('Create Order'))
vi.mock('./components/Quotations', () => page('Quotations'))
vi.mock('./components/Invoices', () => page('Invoices'))
vi.mock('./components/Traceability', () => page('Traceability'))
vi.mock('./components/ShipmentTracking', () => page('Shipment Tracking'))
vi.mock('./components/ExchangeRate', () => page('Exchange Rate'))
vi.mock('./components/ValuationReport', () => page('Valuation Report'))
vi.mock('./components/UserManagement', () => page('User Management'))
vi.mock('./components/ManagementData', () => page('Management Data'))

// Opens the app's real router at the given URL (plain render, as renderWithProviders adds its own router)
async function openApp(path: string, queryClient: QueryClient = createTestQueryClient()) {
  await router.navigate(path)
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  auth.currentUser = null
  getCurrentUser.mockReset().mockResolvedValue({ data: { users: [] } })
})

// FindByText waits asynchronously for routed page content to appear (Testing Library. 2023; Vitest, 2026).
describe('routes', () => {
  it.each([
    '/',
    '/dashboard',
    '/inventory',
    `/inventory/${PRODUCT_ID}`,
    '/inventory/add',
    '/inventory/scan',
    '/orders',
    '/orders/create',
    '/quotations',
    '/invoices',
    '/traceability',
    '/shipment-tracking',
    '/exchange-rate',
    '/valuation-report',
    '/user-management',
    '/management-data',
  ])('sends a signed-out user from %s to the login page', async (path) => {
    await openApp(path)

    await screen.findByText('Login page')
    expect(router.state.location.pathname).toBe('/login')
  })

  describe('when signed in', () => {
    beforeEach(() => {
      auth.currentUser = { uid: 'user-1' }
    })

    it('opens the dashboard from /', async () => {
      await openApp('/')

      await screen.findByText('Dashboard page')
      expect(router.state.location.pathname).toBe('/dashboard')
    })

    // inventory/:id sits beside inventory/add and inventory/scan, so those two must not be read as an id
    it.each([
      ['/inventory/add', 'Add Inventory page'],
      ['/inventory/scan', 'Barcode Scan page'],
      [`/inventory/${PRODUCT_ID}`, 'Inventory Details page'],
    ])('opens %s as the %s', async (path, pageName) => {
      await openApp(path)

      await screen.findByText(pageName)
    })

    // Data Connect keeps one cached GetCurrentUser result whoever is signed in, so a cached read shows the previous user
    it("waits for the signed-in user's own profile from the server before opening a page", async () => {
      let finish = () => {}
      getCurrentUser.mockReturnValue(new Promise((resolve) => { finish = () => resolve({ data: { users: [] } }) }))

      await openApp('/dashboard')

      expect(getCurrentUser).toHaveBeenCalledWith(expect.anything(), { fetchPolicy: 'SERVER_ONLY' })
      expect(screen.queryByText('Dashboard page')).toBeNull()
      finish()
      await screen.findByText('Dashboard page')
    })

    it("forgets the previous user's cached data when they sign out", async () => {
      const queryClient = createTestQueryClient()
      queryClient.setQueryData(['GetCurrentUser'], { users: [{ id: 'user-1', role: 'ADMIN' }] })
      await openApp('/dashboard', queryClient)
      await screen.findByText('Dashboard page')

      await act(async () => { await auth.listener?.(null) })

      await screen.findByText('Login page')
      expect(queryClient.getQueryCache().getAll()).toHaveLength(0)
    })
  })
})
/*
Testing Library. 2025. API. [Online]. Available at: https://testing-library.com/docs/react-testing-library/api/ [Accessed 2 October 2026].
Testing Library. 2023. Async Methods. [Online]. Available at: https://testing-library.com/docs/dom-testing-library/api-async/ [Accessed 2 October 2026].
Vitest. 2026. Vi. [Online]. Available at: https://vitest.dev/api/vi [Accessed 2 October 2026].
*/