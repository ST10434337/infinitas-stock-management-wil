import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '../../../test/utils'
import UserManagement from './UserManagement'

// The signed-in administrator
const ADA = {
  id: 'admin-1',
  firstName: 'Ada',
  lastName: 'Admin',
  username: 'ada',
  email: 'ada@example.com',
  role: 'ADMIN',
  active: true,
  createdAt: '2026-01-10T08:00:00Z',
  updatedAt: '2026-01-10T08:00:00Z',
}

// An active sales rep, the user most tests manage
const SAM = {
  id: 'user-2',
  firstName: 'Sam',
  lastName: 'Sales',
  username: null,
  email: 'sam@example.com',
  role: 'SALES_REP',
  active: true,
  createdAt: '2026-02-15T08:00:00Z',
  updatedAt: '2026-02-15T08:00:00Z',
}

// What the mocked ListUsers returns, which each test can change
const list = vi.hoisted(() => ({
  users: [] as unknown[],
  isLoading: false,
  error: null as Error | null,
}))

// Stand-ins for the list's refetch, the fresh list load and each mutation's mutateAsync
const mocks = vi.hoisted(() => ({
  refetchUsers: vi.fn(),
  listUsers: vi.fn(),
  listSalesReps: vi.fn(),
  updateUserStatus: vi.fn(),
  updateUserRole: vi.fn(),
  updateUser: vi.fn(),
}))

vi.mock('@dataconnect/generated/react', () => ({
  useGetCurrentUser: () => ({ data: { users: [ADA] } }),
  useListUsers: () => ({
    data: list.isLoading || list.error ? undefined : { users: list.users },
    isLoading: list.isLoading,
    error: list.error,
    refetch: mocks.refetchUsers,
  }),
  useUpdateUserStatus: () => ({ mutate: mocks.updateUserStatus, mutateAsync: mocks.updateUserStatus, isPending: false }),
  useUpdateUserRole: () => ({ mutate: mocks.updateUserRole, mutateAsync: mocks.updateUserRole, isPending: false }),
  useUpdateUser: () => ({ mutate: mocks.updateUser, mutateAsync: mocks.updateUser, isPending: false }),
}))

// The fresh list load is called directly rather than through a hook, so only it is replaced
vi.mock('@dataconnect/generated', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@dataconnect/generated')>()),
  listUsers: mocks.listUsers,
  listSalesReps: mocks.listSalesReps,
}))

// Shows the page with these users
function renderPage(users: unknown[] = [ADA, SAM]) {
  list.users = users
  return renderWithProviders(<UserManagement />)
}

// A user's row in the table, found by their full name, since the header also shows the signed-in admin's name
function rowFor(fullName: string) {
  return within(screen.getByText(fullName, { selector: 'td p' }).closest('tr')!)
}

// The pop-up's labels aren't linked to their fields, and the table has headings with the same words, so match the label itself
function field(label: string) {
  const input = screen.getByText(label, { selector: 'label' }).parentElement?.querySelector('input, select')
  if (!input) throw new Error(`No field found next to the label "${label}"`)
  return input as HTMLInputElement | HTMLSelectElement
}

beforeEach(() => {
  list.users = []
  list.isLoading = false
  list.error = null

  mocks.refetchUsers.mockReset().mockResolvedValue({ data: { users: [ADA, SAM] } })
  mocks.listUsers.mockReset().mockResolvedValue({ data: { users: [ADA, SAM] } })
  mocks.listSalesReps.mockReset().mockResolvedValue({ data: { users: [SAM] } })
  mocks.updateUserStatus.mockReset().mockResolvedValue({ user_update: { id: SAM.id } })
  mocks.updateUserRole.mockReset().mockResolvedValue({ user_update: { id: SAM.id } })
  mocks.updateUser.mockReset().mockResolvedValue({ user_update: { id: SAM.id } })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('UserManagement', () => {
  it.each([
    ['a non-admin is refused', new Error('Administrator access required. (aborted)'), 'Only administrators can manage users.'],
    ['the list fails for any other reason', new Error('Network error'), 'Failed to load users.'],
  ])('says why the users could not be shown when %s, and logs the real error', (_case, failure, message) => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    list.error = failure
    renderPage()

    screen.getByText(message)
    expect(screen.queryByRole('table')).toBeNull()
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), failure)
  })

  it("doesn't offer to create users, deactivate your own account or change your own role", async () => {
    const user = userEvent.setup()
    renderPage()

    // People create their own sign-in account on the Login page
    expect(screen.queryByRole('button', { name: 'Create New User' })).toBeNull()

    expect(rowFor('Ada Admin').queryByRole('button', { name: 'Deactivate User' })).toBeNull()
    rowFor('Sam Sales').getByRole('button', { name: 'Deactivate User' })

    await user.click(rowFor('Ada Admin').getByRole('button', { name: 'Edit User' }))
    expect(field('Role').disabled).toBe(true)
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    await user.click(rowFor('Sam Sales').getByRole('button', { name: 'Edit User' }))
    expect(field('Role').disabled).toBe(false)
  })

  it('deactivates a user once confirmed, then reloads the list from the server and closes the pop-up', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(rowFor('Sam Sales').getByRole('button', { name: 'Deactivate User' }))
    await user.click(screen.getByRole('button', { name: 'Deactivate' }))

    // A fresh copy from the server first, since refetch alone hands back the old list
    await waitFor(() => expect(mocks.refetchUsers).toHaveBeenCalledOnce())
    expect(mocks.listUsers).toHaveBeenCalledExactlyOnceWith({ fetchPolicy: 'SERVER_ONLY' })
    expect(mocks.listUsers.mock.invocationCallOrder[0]).toBeLessThan(mocks.refetchUsers.mock.invocationCallOrder[0])

    expect(mocks.updateUserStatus).toHaveBeenCalledExactlyOnceWith({ id: 'user-2', active: false })
    expect(screen.queryByRole('heading', { name: 'Deactivate User' })).toBeNull()
  })

  it.each([
    { before: true, after: false, action: 'Deactivate' },
    { before: false, after: true, action: 'Activate' },
  ])('refreshes the cached Sales Reps status after $action succeeds', async ({ before, after, action }) => {
    const user = userEvent.setup({ delay: null })
    const { queryClient } = renderPage([ADA, { ...SAM, active: before }])
    const key = ['ListSalesReps', null]
    queryClient.setQueryData(key, { users: [{ ...SAM, active: before }] })
    const fresh = { users: [{ ...SAM, active: after }] }
    mocks.listSalesReps.mockResolvedValueOnce({ data: fresh })

    await user.click(rowFor('Sam Sales').getByRole('button', { name: `${action} User` }))
    await user.click(screen.getByRole('button', { name: action }))

    await waitFor(() => expect(queryClient.getQueryData(key)).toEqual(fresh))
    expect(mocks.updateUserStatus).toHaveBeenCalledExactlyOnceWith({ id: SAM.id, active: after })
    expect(mocks.listSalesReps).toHaveBeenCalledExactlyOnceWith({ fetchPolicy: 'SERVER_ONLY' })
    expect(mocks.updateUserStatus.mock.invocationCallOrder[0]).toBeLessThan(mocks.listSalesReps.mock.invocationCallOrder[0])
    expect(mocks.listUsers).toHaveBeenCalledOnce()
  })

  it('reports a saved status separately from a failed Sales Reps refresh and marks its cached list stale', async () => {
    const user = userEvent.setup({ delay: null })
    const { queryClient } = renderPage()
    const key = ['ListSalesReps', null]
    queryClient.setQueryData(key, { users: [SAM] })
    const failure = new Error('Network unavailable')
    mocks.listSalesReps.mockRejectedValueOnce(failure)
    vi.spyOn(console, 'error').mockImplementation(() => {})

    await user.click(rowFor('Sam Sales').getByRole('button', { name: 'Deactivate User' }))
    await user.click(screen.getByRole('button', { name: 'Deactivate' }))

    expect((await screen.findByRole('alert')).textContent).toContain('Status saved, but the Sales Reps list could not be refreshed.')
    expect(queryClient.getQueryState(key)?.isInvalidated).toBe(true)
    expect(queryClient.getQueryData(key)).toEqual({ users: [SAM] })
    expect(screen.queryByRole('heading', { name: 'Deactivate User' })).toBeNull()
    expect(mocks.updateUserStatus).toHaveBeenCalledOnce()
    expect(mocks.listUsers).toHaveBeenCalledOnce()
  })

  it('saves the trimmed details and a changed role on Save Changes, then reloads the list from the server', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(rowFor('Sam Sales').getByRole('button', { name: 'Edit User' }))

    // Changing it here wouldn't change the email Sam signs in with
    expect((field('Email Address') as HTMLInputElement).readOnly).toBe(true)

    await user.clear(field('First Name'))
    await user.type(field('First Name'), '  Samuel ')
    await user.clear(field('Last Name'))
    await user.type(field('Last Name'), ' Sales-Smith  ')
    await user.type(field('Username'), '  sam  ')
    await user.selectOptions(field('Role'), 'INVENTORY_CLERK')

    // Nothing is saved until Save Changes is pressed
    expect(mocks.updateUserRole).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    await waitFor(() => expect(mocks.refetchUsers).toHaveBeenCalledOnce())
    expect(mocks.listUsers).toHaveBeenCalledExactlyOnceWith({ fetchPolicy: 'SERVER_ONLY' })
    expect(mocks.listUsers.mock.invocationCallOrder[0]).toBeLessThan(mocks.refetchUsers.mock.invocationCallOrder[0])

    expect(mocks.updateUser).toHaveBeenCalledExactlyOnceWith({
      id: 'user-2',
      firstName: 'Samuel',
      lastName: 'Sales-Smith',
      username: 'sam',
      email: 'sam@example.com',
    })
    expect(mocks.updateUserRole).toHaveBeenCalledExactlyOnceWith({ id: 'user-2', role: 'INVENTORY_CLERK' })
    // The details are saved before the role
    expect(mocks.updateUser.mock.invocationCallOrder[0]).toBeLessThan(mocks.updateUserRole.mock.invocationCallOrder[0])
    expect(screen.queryByRole('heading', { name: 'Edit User' })).toBeNull()
  })

  it("doesn't save the role when only the details were changed", async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(rowFor('Sam Sales').getByRole('button', { name: 'Edit User' }))
    await user.clear(field('Last Name'))
    await user.type(field('Last Name'), 'Smith')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    await waitFor(() => expect(mocks.refetchUsers).toHaveBeenCalledOnce())
    // Sam has no username, so the blank field is saved as none
    expect(mocks.updateUser).toHaveBeenCalledExactlyOnceWith({
      id: 'user-2',
      firstName: 'Sam',
      lastName: 'Smith',
      username: null,
      email: 'sam@example.com',
    })
    expect(mocks.updateUserRole).not.toHaveBeenCalled()
  })

  it.each(['Cancel', 'Close'])('discards a changed role when the pop-up is closed with %s', async (button) => {
    const user = userEvent.setup()
    renderPage()

    await user.click(rowFor('Sam Sales').getByRole('button', { name: 'Edit User' }))
    await user.selectOptions(field('Role'), 'INVENTORY_CLERK')
    await user.click(screen.getByRole('button', { name: button }))

    expect(mocks.updateUser).not.toHaveBeenCalled()
    expect(mocks.updateUserRole).not.toHaveBeenCalled()

    // Reopening shows Sam's saved role again
    await user.click(rowFor('Sam Sales').getByRole('button', { name: 'Edit User' }))
    expect(field('Role').value).toBe('SALES_REP')
  })

  it.each(['First Name', 'Last Name'])('asks for both names and sends nothing when the %s is only spaces', async (label) => {
    const user = userEvent.setup()
    renderPage()

    await user.click(rowFor('Sam Sales').getByRole('button', { name: 'Edit User' }))
    await user.clear(field(label))
    await user.type(field(label), '   ')
    await user.selectOptions(field('Role'), 'INVENTORY_CLERK')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    await screen.findByText('Please enter a first name and last name.')
    expect(mocks.updateUser).not.toHaveBeenCalled()
    expect(mocks.updateUserRole).not.toHaveBeenCalled()
    screen.getByRole('heading', { name: 'Edit User' })
  })

  it("still treats a save as done when reloading the list afterwards fails, and only logs the reload", async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const reloadFailure = new Error('Network error')
    mocks.listUsers.mockRejectedValueOnce(reloadFailure)
    const user = userEvent.setup()
    renderPage()

    await user.click(rowFor('Sam Sales').getByRole('button', { name: 'Edit User' }))
    await user.clear(field('Last Name'))
    await user.type(field('Last Name'), 'Smith')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    await waitFor(() => expect(consoleError).toHaveBeenCalledWith(expect.any(String), reloadFailure))
    expect(mocks.updateUser).toHaveBeenCalledOnce()
    expect(screen.queryByRole('heading', { name: 'Edit User' })).toBeNull()
    expect(screen.queryByText('Could not save the changes. Please try again.')).toBeNull()
  })

  const detailsRefused = new Error('You can only update your own profile unless you are an administrator. (aborted)')

  it.each([
    ['the server refuses it', () => mocks.updateUser.mockRejectedValueOnce(detailsRefused), detailsRefused],
    // An empty result means no user had that id, so nothing was saved
    ['the user no longer exists', () => mocks.updateUser.mockResolvedValueOnce({ user_update: null }), expect.any(Error)],
  ])('keeps the Edit pop-up open with what was entered when nothing saves because %s', async (_case, fail, logged) => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    fail()
    const user = userEvent.setup()
    renderPage()

    await user.click(rowFor('Sam Sales').getByRole('button', { name: 'Edit User' }))
    await user.clear(field('First Name'))
    await user.type(field('First Name'), 'Samuel')
    await user.selectOptions(field('Role'), 'INVENTORY_CLERK')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    await screen.findByText('Could not save the changes. Please try again.')
    expect(field('First Name').value).toBe('Samuel')
    expect(field('Role').value).toBe('INVENTORY_CLERK')
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), logged)

    // The role isn't tried once the details have failed, and nothing changed to reload
    expect(mocks.updateUserRole).not.toHaveBeenCalled()
    expect(mocks.listUsers).not.toHaveBeenCalled()
  })

  const roleRefused = new Error('Administrator access required. You cannot change your own role. (aborted)')

  it.each([
    ['the server refuses it', () => mocks.updateUserRole.mockRejectedValueOnce(roleRefused), roleRefused],
    ['the user no longer exists', () => mocks.updateUserRole.mockResolvedValueOnce({ user_update: null }), expect.any(Error)],
  ])('says the details saved but the role did not when the role fails because %s, and reloads the list', async (_case, fail, logged) => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    fail()
    const user = userEvent.setup()
    renderPage()

    await user.click(rowFor('Sam Sales').getByRole('button', { name: 'Edit User' }))
    await user.clear(field('First Name'))
    await user.type(field('First Name'), 'Samuel')
    await user.selectOptions(field('Role'), 'INVENTORY_CLERK')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    await screen.findByText('The user details were saved, but the role could not be updated. Please try again.')
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), logged)

    // The saved details show in the list, and the chosen role stays selected to try again
    await waitFor(() => expect(mocks.refetchUsers).toHaveBeenCalledOnce())
    expect(mocks.listUsers).toHaveBeenCalledExactlyOnceWith({ fetchPolicy: 'SERVER_ONLY' })
    screen.getByRole('heading', { name: 'Edit User' })
    expect(field('Role').value).toBe('INVENTORY_CLERK')
  })

  const refused = new Error('Administrator access required. You cannot change your own status. (aborted)')

  it.each([
    ['the server refuses it', () => mocks.updateUserStatus.mockRejectedValueOnce(refused), refused],
    // An empty result means no user had that id, so nothing was saved
    ['the user no longer exists', () => mocks.updateUserStatus.mockResolvedValueOnce({ user_update: null }), expect.any(Error)],
  ])('keeps the pop-up open with a clean message when a status change fails because %s', async (_case, fail, logged) => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    fail()
    const user = userEvent.setup()
    renderPage()

    await user.click(rowFor('Sam Sales').getByRole('button', { name: 'Deactivate User' }))
    await user.click(screen.getByRole('button', { name: 'Deactivate' }))

    await screen.findByText('Could not save the changes. Please try again.')
    screen.getByRole('heading', { name: 'Deactivate User' })
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), logged)
    expect(mocks.listUsers).not.toHaveBeenCalled()
    expect(mocks.listSalesReps).not.toHaveBeenCalled()
  })
})
