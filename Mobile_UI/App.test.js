import { act, render, screen, userEvent, waitFor } from '@testing-library/react-native'
import { QueryClient } from '@tanstack/react-query'
import { createUserWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth'
import { createUser, getCurrentUser } from './src/dataconnect-generated'
import App from './App'

jest.mock('firebase/auth', () => ({
  onAuthStateChanged: jest.fn(),
  signOut: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
}))
// Also covers LoginScreen's @dataconnect/generated import, which resolves to the same files
jest.mock('./src/dataconnect-generated', () => ({ getCurrentUser: jest.fn(), createUser: jest.fn() }))
// Screens only call these hooks once signed in, and the signed-in app is a stand-in here
jest.mock('@dataconnect/generated/react', () => ({}))
// The stand-in also lists the stack screens registered beside it, which depend on the signed-in role
jest.mock('./navigation/DrawerNavigator', () => {
  const { Text } = require('react-native')
  const { useNavigation } = require('@react-navigation/native')
  return function SignedInApp() {
    const routeNames = useNavigation().getState().routeNames
    return (
      <>
        <Text>Signed-in app</Text>
        <Text>{`Stack: ${routeNames.join(', ')}`}</Text>
      </>
    )
  }
})
jest.mock('firebase/data-connect', () => ({ QueryFetchPolicy: { SERVER_ONLY: 'SERVER_ONLY' } }))

// The app's auth listener, so each test decides who signs in or out
let authListener

beforeEach(() => {
  global.alert = jest.fn()
  onAuthStateChanged.mockImplementation((_auth, callback) => {
    authListener = callback
    return () => {}
  })
  getCurrentUser.mockReset().mockResolvedValue({ data: { users: [] } })
  createUser.mockReset()
  signOut.mockReset()
})

describe('App', () => {
  // Data Connect keeps one cached GetCurrentUser result whoever is signed in, so a cached read gives the previous user's role
  it("loads each signed-in user's own profile from the server", async () => {
    render(<App />)

    await act(async () => { await authListener({ uid: 'user-1' }) })

    await waitFor(() => expect(getCurrentUser).toHaveBeenCalledWith({ fetchPolicy: 'SERVER_ONLY' }))
  })

  it("forgets the previous user's cached data when they sign out", async () => {
    const clear = jest.spyOn(QueryClient.prototype, 'clear')
    render(<App />)

    await act(async () => { await authListener(null) })

    expect(clear).toHaveBeenCalled()
    clear.mockRestore()
  })

  // Firebase signs a new account in before Create Profile has saved its profile
  it("lets a newly registered user in once their profile is saved", async () => {
    const user = userEvent.setup()
    let saved = false
    createUserWithEmailAndPassword.mockImplementation(async () => {
      authListener({ uid: 'new-user' })
      return { user: { uid: 'new-user' } }
    })
    createUser.mockImplementation(async () => { saved = true })
    getCurrentUser.mockImplementation(async () => ({
      data: { users: saved ? [{ id: 'new-user', role: 'INVENTORY_CLERK', active: true }] : [] },
    }))
    render(<App />)
    await act(async () => { await authListener(null) })

    await user.press(screen.getAllByText('Create Profile')[0])
    await user.type(screen.getByPlaceholderText('First Name'), 'New')
    await user.type(screen.getByPlaceholderText('Last Name'), 'Clerk')
    await user.press(screen.getByText('Inventory Clerk'))
    await user.type(screen.getByPlaceholderText('Email Address'), 'new.clerk@ihms.test')
    await user.type(screen.getByPlaceholderText('Password'), 'secret1')
    await user.press(screen.getAllByText('Create Profile').at(-1))

    expect(await screen.findByText('Signed-in app')).toBeOnTheScreen()
    expect(createUser).toHaveBeenCalledWith(expect.objectContaining({ id: 'new-user', role: 'INVENTORY_CLERK' }))
    expect(signOut).not.toHaveBeenCalled()
    expect(global.alert).not.toHaveBeenCalled()
  })
})

// The signed-in user's own profile, as GetCurrentUser returns it
function profile(role, active = true) {
  return { data: { users: [{ id: 'user-1', firstName: 'Test', lastName: 'User', role, active }] } }
}

// Nobody gets a screen until an active profile with a role this app knows has loaded 
describe('App account checks', () => {
  it.each([
    ['has no profile', { data: { users: [] } }, "Your account isn't set up for this system. Please contact an administrator."],
    ['is deactivated', profile('SALES_REP', false), 'Your account has been deactivated. Please contact an administrator.'],
    ['has a role this app does not know', profile('SALES_COORDINATOR'), "Your account's role isn't recognised. Please contact an administrator."],
  ])('signs out a user who %s and says why', async (_case, result, message) => {
    getCurrentUser.mockResolvedValue(result)
    render(<App />)

    await act(async () => { await authListener({ uid: 'user-1' }) })

    await waitFor(() => expect(global.alert).toHaveBeenCalledWith(message))
    expect(signOut).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('Signed-in app')).toBeNull()
    expect(screen.getAllByText('Create Profile').length).toBeGreaterThan(0)
  })

  it('shows only a loading message while the profile loads', async () => {
    getCurrentUser.mockReturnValue(new Promise(() => {}))
    render(<App />)

    await act(async () => { authListener({ uid: 'user-1' }) })

    expect(await screen.findByText('Loading your account...')).toBeOnTheScreen()
    expect(screen.queryByText('Signed-in app')).toBeNull()
  })

  it('offers Retry when the profile could not load, and lets the user in once it does', async () => {
    const user = userEvent.setup()
    jest.spyOn(console, 'error').mockImplementation(() => {})
    getCurrentUser.mockRejectedValueOnce(new Error('network down')).mockResolvedValue(profile('MANAGER'))
    render(<App />)

    await act(async () => { await authListener({ uid: 'user-1' }) })

    expect(await screen.findByText('Could not load your account. Please try again.')).toBeOnTheScreen()
    expect(screen.queryByText('Signed-in app')).toBeNull()

    await user.press(screen.getByText('Retry'))

    expect(await screen.findByText('Signed-in app')).toBeOnTheScreen()
    expect(signOut).not.toHaveBeenCalled()
    console.error.mockRestore()
  })

  // Screens a role may not open are not registered, so no button or navigate() call can reach them
  it.each([
    ['ADMIN', 'Main, Create Invoice, View Invoice Details, Create Quotation, View Quotation, Order Details, Create Inventory, Orders, CreateOrders, View Inventory'],
    ['MANAGER', 'Main, View Invoice Details, View Quotation, Order Details, Orders, View Inventory'],
    ['SALES_REP', 'Main, Create Invoice, View Invoice Details, Create Quotation, View Quotation, Order Details, Orders, CreateOrders, View Inventory'],
    ['INVENTORY_CLERK', 'Main, Create Inventory, View Inventory'],
    ['SUPPLIER_COORDINATOR', 'Main, View Inventory'],
  ])('registers only the stack screens a %s may open', async (role, screens) => {
    getCurrentUser.mockResolvedValue(profile(role))
    render(<App />)

    await act(async () => { await authListener({ uid: 'user-1' }) })

    expect(await screen.findByText(`Stack: ${screens}`)).toBeOnTheScreen()
  })
})
