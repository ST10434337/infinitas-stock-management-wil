import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, render, screen } from '@testing-library/react' // (Testing Library. 2025).
import userEvent from '@testing-library/user-event'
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

const signOut = vi.hoisted(() => vi.fn())

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (_auth: unknown, callback: (user: unknown) => void) => {
    auth.listener = callback
    callback(auth.currentUser)
    return () => {}
  },
  signOut,
}))

const getCurrentUser = vi.hoisted(() => vi.fn())
vi.mock('@dataconnect/generated', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@dataconnect/generated')>()),
  getCurrentUser,
}))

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
vi.mock('./components/ViewOrder', () => page('View Order'))
vi.mock('./components/Quotations', () => page('Quotations'))
vi.mock('./components/ViewQuotation', () => page('View Quotation'))
vi.mock('./components/Invoices', () => page('Invoices'))
vi.mock('./components/ViewInvoice', () => page('View Invoice'))
vi.mock('./components/Traceability', () => page('Traceability'))
vi.mock('./components/ExchangeRate', () => page('Exchange Rate'))
vi.mock('./components/ValuationReport', () => page('Valuation Report'))
vi.mock('./components/UserManagement', () => page('User Management'))
vi.mock('./components/ManagementData', () => page('Management Data'))

// The signed-in user's own profile, as GetCurrentUser returns it
function profile(role: string, active = true) {
  return { data: { users: [{ id: 'user-1', firstName: 'Test', lastName: 'User', role, active }] } }
}

const NO_ACCESS = "You don't have access to this page."

// Opens the app's real router at the given URL (plain render, as renderWithProviders adds its own router)
async function openApp(path: string, queryClient: QueryClient = createTestQueryClient()) {
  await act(async () => {
    await router.navigate(path)
    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    )
  })
}

beforeEach(() => {
  auth.currentUser = null
  getCurrentUser.mockReset().mockResolvedValue(profile('ADMIN'))
  signOut.mockReset().mockResolvedValue(undefined)
})

afterEach(() => {
  vi.restoreAllMocks()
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
    `/orders/${PRODUCT_ID}`,
    '/quotations',
    `/quotations/${PRODUCT_ID}`,
    '/invoices', `/invoices/${PRODUCT_ID}`,
    '/traceability',
    '/exchange-rate',
    '/valuation-report',
    '/user-management',
    '/management-data',
    '/shipment-tracking',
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

    // Shipment Tracking was removed from the Demo, so its old address leads to the Dashboard like any unknown one
    it.each(['/shipment-tracking', '/no-such-page'])('sends %s to the dashboard', async (path) => {
      await openApp(path)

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
      getCurrentUser.mockReturnValue(new Promise((resolve) => { finish = () => resolve(profile('ADMIN')) }))

      await openApp('/dashboard')

      expect(getCurrentUser).toHaveBeenCalledWith(expect.anything(), { fetchPolicy: 'SERVER_ONLY' })
      screen.getByText('Authenticating...')
      expect(screen.queryByText('Dashboard page')).toBeNull()
      await act(async () => { finish() })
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

  // Nobody gets a page until an active profile with a role this app knows has loaded
  describe('account problems', () => {
    beforeEach(() => {
      auth.currentUser = { uid: 'user-1' }
    })

    it.each([
      ['has no profile', { data: { users: [] } }, "Your account isn't set up for this system. Please contact an administrator."],
      ['is deactivated', profile('SALES_REP', false), 'Your account has been deactivated. Please contact an administrator.'],
      ['has a role this app does not know', profile('SALES_COORDINATOR'), "Your account's role isn't recognised. Please contact an administrator."],
    ])('shows no page to a user who %s, only why and a way to sign out', async (_case, result, message) => {
      const user = userEvent.setup()
      getCurrentUser.mockResolvedValue(result)
      await openApp('/dashboard')

      await screen.findByText(message)
      expect(screen.queryByText('Dashboard page')).toBeNull()
      expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull()

      await user.click(screen.getByRole('button', { name: 'Sign out' }))
      expect(signOut).toHaveBeenCalledOnce()
    })

    it('offers Retry when the profile could not load, and opens the page once it does', async () => {
      const user = userEvent.setup()
      vi.spyOn(console, 'error').mockImplementation(() => {})
      getCurrentUser.mockRejectedValueOnce(new Error('network down'))
      await openApp('/dashboard')

      await screen.findByText('Could not load your account. Please try again.')
      expect(screen.queryByText('Dashboard page')).toBeNull()

      await user.click(screen.getByRole('button', { name: 'Retry' }))

      await screen.findByText('Dashboard page')
    })
  })

  // Typing a page's address must respect the same roles as the menu
  describe('direct addresses by role', () => {
    beforeEach(() => {
      auth.currentUser = { uid: 'user-1' }
    })

    const PAGES: [string, string][] = [
      ['/dashboard', 'Dashboard page'],
      ['/inventory', 'Inventory List page'],
      [`/inventory/${PRODUCT_ID}`, 'Inventory Details page'],
      ['/inventory/add', 'Add Inventory page'],
      ['/inventory/scan', 'Barcode Scan page'],
      ['/orders', 'Orders List page'],
      ['/orders/create', 'Create Order page'],
      [`/orders/${PRODUCT_ID}`, 'View Order page'],
      ['/quotations', 'Quotations page'],
      [`/quotations/${PRODUCT_ID}`, 'View Quotation page'],
      ['/invoices', 'Invoices page'],
      [`/invoices/${PRODUCT_ID}`, 'View Invoice page'],
      ['/traceability', 'Traceability page'],
      ['/exchange-rate', 'Exchange Rate page'],
      ['/valuation-report', 'Valuation Report page'],
      ['/management-data', 'Management Data page'],
      ['/user-management', 'User Management page'],
    ]

    // The pages each role may open
    const ALLOWED: Record<string, string[]> = {
      ADMIN: PAGES.map(([path]) => path),
      MANAGER: ['/dashboard', '/inventory', `/inventory/${PRODUCT_ID}`, '/orders', `/orders/${PRODUCT_ID}`, '/quotations', `/quotations/${PRODUCT_ID}`, '/invoices', `/invoices/${PRODUCT_ID}`, '/traceability', '/exchange-rate', '/valuation-report', '/management-data'],
      SALES_REP: ['/dashboard', '/inventory', `/inventory/${PRODUCT_ID}`, '/orders', '/orders/create', `/orders/${PRODUCT_ID}`, '/quotations', `/quotations/${PRODUCT_ID}`, '/invoices', `/invoices/${PRODUCT_ID}`, '/traceability', '/exchange-rate', '/valuation-report', '/management-data'],
      INVENTORY_CLERK: ['/dashboard', '/inventory', `/inventory/${PRODUCT_ID}`, '/inventory/add', '/inventory/scan', '/traceability', '/management-data'],
      SUPPLIER_COORDINATOR: ['/dashboard', '/inventory', `/inventory/${PRODUCT_ID}`, '/traceability', '/management-data'],
    }

    const CASES = Object.entries(ALLOWED).flatMap(([role, allowed]) =>
      PAGES.map(([path, pageName]) => [role, path, pageName, allowed.includes(path)] as const),
    )

    it.each(CASES)('%s at %s: %s opens = %s', async (role, path, pageName, allowed) => {
      getCurrentUser.mockResolvedValue(profile(role))
      await openApp(path)

      if (allowed) {
        await screen.findByText(pageName)
      } else {
        await screen.findByText(NO_ACCESS)
        expect(screen.queryByText(pageName)).toBeNull()
      }
    })
  })
})
/*
Testing Library. 2025. API. [Online]. Available at: https://testing-library.com/docs/react-testing-library/api/ [Accessed 2 October 2026].
Testing Library. 2023. Async Methods. [Online]. Available at: https://testing-library.com/docs/dom-testing-library/api-async/ [Accessed 2 October 2026].
Vitest. 2026. Vi. [Online]. Available at: https://vitest.dev/api/vi [Accessed 2 October 2026].
*/
