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
jest.mock('./navigation/DrawerNavigator', () => {
  const { Text } = require('react-native')
  return () => <Text>Signed-in app</Text>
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
