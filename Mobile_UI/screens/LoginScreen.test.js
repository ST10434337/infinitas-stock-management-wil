import { screen, userEvent } from '@testing-library/react-native'
import { signInWithEmailAndPassword } from 'firebase/auth'
import LoginScreen from './LoginScreen'
import { renderWithProviders } from '../test/utils'

// Real Firebase Auth is untransformed ESM in Jest, and these tests only need the sign-in call
jest.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
}))
jest.mock('@dataconnect/generated', () => ({ createUser: jest.fn() }))

// Whether the password field currently hides what was typed
function passwordIsHidden() {
  return screen.getByPlaceholderText('Password').props.secureTextEntry
}

describe('LoginScreen Show password', () => {
  it('hides the password until Show password is ticked on Sign In, keeping what was typed', async () => {
    const user = userEvent.setup()
    renderWithProviders(<LoginScreen />)
    await user.type(screen.getByPlaceholderText('Password'), 'secret1')

    expect(passwordIsHidden()).toBe(true)

    await user.press(screen.getByRole('checkbox', { name: 'Show password', checked: false }))
    screen.getByRole('checkbox', { name: 'Show password', checked: true })
    expect(passwordIsHidden()).toBe(false)
    expect(screen.getByPlaceholderText('Password')).toHaveDisplayValue('secret1')

    await user.press(screen.getByRole('checkbox', { name: 'Show password' }))
    expect(passwordIsHidden()).toBe(true)
    expect(screen.getByPlaceholderText('Password')).toHaveDisplayValue('secret1')
  })

  it('hides the password until Show password is ticked on Create Profile, keeping every entered value', async () => {
    const user = userEvent.setup()
    renderWithProviders(<LoginScreen />)
    await user.press(screen.getAllByText('Create Profile')[0])
    await user.type(screen.getByPlaceholderText('First Name'), 'Thandi')
    await user.type(screen.getByPlaceholderText('Email Address'), 'thandi@example.com')
    await user.type(screen.getByPlaceholderText('Password'), 'secret1')

    expect(passwordIsHidden()).toBe(true)

    await user.press(screen.getByRole('checkbox', { name: 'Show password', checked: false }))
    expect(passwordIsHidden()).toBe(false)

    await user.press(screen.getByRole('checkbox', { name: 'Show password', checked: true }))
    expect(passwordIsHidden()).toBe(true)
    expect(screen.getByPlaceholderText('First Name')).toHaveDisplayValue('Thandi')
    expect(screen.getByPlaceholderText('Email Address')).toHaveDisplayValue('thandi@example.com')
    expect(screen.getByPlaceholderText('Password')).toHaveDisplayValue('secret1')
  })

  it('signs in with the typed password after it was shown and hidden again', async () => {
    const user = userEvent.setup()
    renderWithProviders(<LoginScreen />)
    await user.type(screen.getByPlaceholderText('Email Address'), 'clerk@example.com')
    await user.type(screen.getByPlaceholderText('Password'), 'secret1')

    await user.press(screen.getByRole('checkbox', { name: 'Show password' }))
    await user.press(screen.getByRole('checkbox', { name: 'Show password' }))
    await user.press(screen.getAllByText('Sign In').at(-1))

    expect(signInWithEmailAndPassword).toHaveBeenCalledWith(expect.anything(), 'clerk@example.com', 'secret1')
  })
})
