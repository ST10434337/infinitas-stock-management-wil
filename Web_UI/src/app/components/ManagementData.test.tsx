import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { renderWithProviders } from '../../../test/utils'
import ManagementData from './ManagementData'

const MANUFACTURER_ID = '1b3d5f7a-9c0e-4a2b-8d4f-6b8d0f2a4c11'
const SUPPLIER_ID = '2c4e6a8b-0d1f-4b3c-9e5a-7c9e1a3b5d12'
const LOCATION_ID = '3d5f7b9c-1e2a-4c4d-8f6b-8d0f2b4c6e13'
const HOSPITAL_ID = '4e6a8c0d-2f3b-4d5e-9a7c-9e1a3c5d7f14'
const SALES_REP_ID = 'user-1727700000000'

// One record per tab, so every table has a row to show and delete
const MANUFACTURERS = [{ id: MANUFACTURER_ID, name: 'Medtronic', country: 'Ireland' }]
const SUPPLIERS = [
  {
    id: SUPPLIER_ID,
    name: 'Surgical Supplies SA',
    email: 'orders@surgicalsupplies.co.za',
    phone: '021 555 0100',
    currency: 'ZAR',
    manufacturer: { id: MANUFACTURER_ID, name: 'Medtronic' },
  },
]
const LOCATIONS = [{ id: LOCATION_ID, name: 'Main Warehouse', description: 'Racks A to F' }]
const HOSPITALS = [
  {
    id: HOSPITAL_ID,
    customerCode: 'TYG-001',
    name: 'Tygerberg Hospital',
    address: 'Francie van Zijl Dr, Cape Town',
    phone: '021 938 4911',
    email: null,
  },
]
const SALES_REPS = [
  { id: SALES_REP_ID, firstName: 'Thandi', lastName: 'Nkosi', email: 'thandi@ihms.co.za', username: null, active: true },
]

// What each mocked list returns, which each test can change
const list = vi.hoisted(() => ({
  manufacturers: [] as unknown[],
  suppliers: [] as unknown[],
  inventoryLocations: [] as unknown[],
  hospitals: [] as unknown[],
  users: [] as unknown[],
  // Whether each list was allowed to load, which depends on the tabs the role can see
  enabled: {} as Record<string, boolean | undefined>,
}))

// Stand-ins for each list's refetch, the fresh list loads and the mutations' mutateAsync
const mocks = vi.hoisted(() => ({
  refetchManufacturers: vi.fn(),
  refetchSuppliers: vi.fn(),
  refetchLocations: vi.fn(),
  refetchHospitals: vi.fn(),
  refetchSalesReps: vi.fn(),
  listManufacturers: vi.fn(),
  listSuppliers: vi.fn(),
  listInventoryLocations: vi.fn(),
  listHospitals: vi.fn(),
  listSalesReps: vi.fn(),
  createManufacturer: vi.fn(),
  deleteManufacturer: vi.fn(),
  createSupplier: vi.fn(),
  deleteSupplier: vi.fn(),
  createLocation: vi.fn(),
  deleteLocation: vi.fn(),
  createHospital: vi.fn(),
  deleteHospital: vi.fn(),
  deleteUser: vi.fn(),
}))

vi.mock('@dataconnect/generated/react', () => ({
  useListManufacturers: (options?: { enabled?: boolean }) => {
    list.enabled.manufacturers = options?.enabled
    return { data: { manufacturers: list.manufacturers }, refetch: mocks.refetchManufacturers }
  },
  useListSuppliers: (options?: { enabled?: boolean }) => {
    list.enabled.suppliers = options?.enabled
    return { data: { suppliers: list.suppliers }, refetch: mocks.refetchSuppliers }
  },
  useListInventoryLocations: (options?: { enabled?: boolean }) => {
    list.enabled.locations = options?.enabled
    return { data: { inventoryLocations: list.inventoryLocations }, refetch: mocks.refetchLocations }
  },
  useListHospitals: (options?: { enabled?: boolean }) => {
    list.enabled.hospitals = options?.enabled
    return { data: { hospitals: list.hospitals }, refetch: mocks.refetchHospitals }
  },
  useListSalesReps: (options?: { enabled?: boolean }) => {
    list.enabled.salesReps = options?.enabled
    return { data: { users: list.users }, refetch: mocks.refetchSalesReps }
  },
  useCreateManufacturerRecord: () => ({ mutateAsync: mocks.createManufacturer }),
  useDeleteManufacturerRecord: () => ({ mutateAsync: mocks.deleteManufacturer }),
  useCreateSupplierRecord: () => ({ mutateAsync: mocks.createSupplier }),
  useDeleteSupplierRecord: () => ({ mutateAsync: mocks.deleteSupplier }),
  useCreateLocationRecord: () => ({ mutateAsync: mocks.createLocation }),
  useDeleteLocationRecord: () => ({ mutateAsync: mocks.deleteLocation }),
  useCreateHospitalRecord: () => ({ mutateAsync: mocks.createHospital }),
  useDeleteHospitalRecord: () => ({ mutateAsync: mocks.deleteHospital }),
  useDeleteUserRecord: () => ({ mutateAsync: mocks.deleteUser }),
}))

// The fresh list loads are called directly rather than through hooks, so only they are replaced
vi.mock('@dataconnect/generated', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@dataconnect/generated')>()),
  listManufacturers: mocks.listManufacturers,
  listSuppliers: mocks.listSuppliers,
  listInventoryLocations: mocks.listInventoryLocations,
  listHospitals: mocks.listHospitals,
  listSalesReps: mocks.listSalesReps,
}))

// Each tab's add button and pop-up title use the singular of the tab's name
const SINGULAR = {
  Manufacturers: 'Manufacturer',
  Suppliers: 'Supplier',
  Locations: 'Location',
  Hospitals: 'Hospital',
  'Sales Reps': 'Sales Rep',
} as const

type Tab = keyof typeof SINGULAR

// Switches to the tab (Manufacturers is open to start with) and opens its add form
async function openAddForm(user: UserEvent, tab: Tab = 'Manufacturers') {
  await user.click(screen.getByRole('button', { name: tab }))
  await user.click(screen.getByRole('button', { name: `Add New ${SINGULAR[tab]}` }))
}

// The pop-up's save button, which is only there while the add form is open
function saveButton() {
  return screen.getByRole('button', { name: 'Save Entity' })
}

// The form's labels aren't linked to their inputs, so find the visible label inside the form and take the field beside it
function field(label: string) {
  const form = saveButton().closest('form')!
  const input = within(form).getByText(label).parentElement?.querySelector('input, select')
  if (!input) throw new Error(`No field found next to the label "${label}"`)
  return input as HTMLInputElement | HTMLSelectElement
}

beforeEach(() => {
  list.manufacturers = MANUFACTURERS
  list.suppliers = SUPPLIERS
  list.inventoryLocations = LOCATIONS
  list.hospitals = HOSPITALS
  list.users = SALES_REPS

  mocks.refetchManufacturers.mockReset().mockResolvedValue({ data: { manufacturers: MANUFACTURERS } })
  mocks.refetchSuppliers.mockReset().mockResolvedValue({ data: { suppliers: SUPPLIERS } })
  mocks.refetchLocations.mockReset().mockResolvedValue({ data: { inventoryLocations: LOCATIONS } })
  mocks.refetchHospitals.mockReset().mockResolvedValue({ data: { hospitals: HOSPITALS } })
  mocks.refetchSalesReps.mockReset().mockResolvedValue({ data: { users: SALES_REPS } })

  mocks.listManufacturers.mockReset().mockResolvedValue({ data: { manufacturers: MANUFACTURERS } })
  mocks.listSuppliers.mockReset().mockResolvedValue({ data: { suppliers: SUPPLIERS } })
  mocks.listInventoryLocations.mockReset().mockResolvedValue({ data: { inventoryLocations: LOCATIONS } })
  mocks.listHospitals.mockReset().mockResolvedValue({ data: { hospitals: HOSPITALS } })
  mocks.listSalesReps.mockReset().mockResolvedValue({ data: { users: SALES_REPS } })

  mocks.createManufacturer.mockReset().mockResolvedValue({ manufacturer_insert: { id: MANUFACTURER_ID } })
  mocks.deleteManufacturer.mockReset().mockResolvedValue({ manufacturer_delete: { id: MANUFACTURER_ID } })
  mocks.createSupplier.mockReset().mockResolvedValue({ supplier_insert: { id: SUPPLIER_ID } })
  mocks.deleteSupplier.mockReset().mockResolvedValue({ supplier_delete: { id: SUPPLIER_ID } })
  mocks.createLocation.mockReset().mockResolvedValue({ inventoryLocation_insert: { id: LOCATION_ID } })
  mocks.deleteLocation.mockReset().mockResolvedValue({ inventoryLocation_delete: { id: LOCATION_ID } })
  mocks.createHospital.mockReset().mockResolvedValue({ hospital_insert: { id: HOSPITAL_ID } })
  mocks.deleteHospital.mockReset().mockResolvedValue({ hospital_delete: { id: HOSPITAL_ID } })
  mocks.deleteUser.mockReset().mockResolvedValue({ user_delete: { id: SALES_REP_ID } })

  // Deleting asks the browser to confirm first, which jsdom can't show, so it says yes unless a test says otherwise
  vi.spyOn(window, 'confirm').mockReturnValue(true)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Manufacturers table', () => {
  it("shows each manufacturer's name under Name, its country under Country and its delete button under Actions", () => {
    renderWithProviders(<ManagementData />)

    const headings = screen.getAllByRole('columnheader').map((heading) => heading.textContent)
    expect(headings).toEqual(['Name', 'Country', 'Actions'])

    // One cell per heading, so each value lines up under its own column
    const cells = within(screen.getAllByRole('row')[1]).getAllByRole('cell')
    expect(cells).toHaveLength(headings.length)
    expect(cells[headings.indexOf('Name')].textContent).toBe('Medtronic')
    expect(cells[headings.indexOf('Country')].textContent).toBe('Ireland')
    within(cells[headings.indexOf('Actions')]).getByRole('button', { name: 'Delete Manufacturer' })
  })
})

describe('Refreshing tabs', () => {
  it.each([
    { tab: 'Suppliers', load: 'listSuppliers', refetch: 'refetchSuppliers' },
    { tab: 'Locations', load: 'listInventoryLocations', refetch: 'refetchLocations' },
    { tab: 'Hospitals', load: 'listHospitals', refetch: 'refetchHospitals' },
    { tab: 'Sales Reps', load: 'listSalesReps', refetch: 'refetchSalesReps' },
  ] as const)('loads the latest $tab records before refetching its table', async ({ tab, load, refetch }) => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<ManagementData />)

    await user.click(screen.getByRole('button', { name: tab }))

    await waitFor(() => expect(mocks[refetch]).toHaveBeenCalledOnce())
    expect(mocks[load]).toHaveBeenCalledExactlyOnceWith({ fetchPolicy: 'SERVER_ONLY' })
    expect(mocks[load].mock.invocationCallOrder[0]).toBeLessThan(mocks[refetch].mock.invocationCallOrder[0])
    expect(mocks.createManufacturer).not.toHaveBeenCalled()
    expect(mocks.deleteManufacturer).not.toHaveBeenCalled()
  })

  it('refreshes Manufacturers when returning to it, including changes made elsewhere', async () => {
    const user = userEvent.setup({ delay: null })
    const { rerender } = renderWithProviders(<ManagementData />)
    await user.click(screen.getByRole('button', { name: 'Suppliers' }))
    mocks.listManufacturers.mockImplementationOnce(async () => {
      list.manufacturers = [...MANUFACTURERS, { id: 'another-manufacturer', name: 'New manufacturer', country: 'South Africa' }]
    })

    await user.click(screen.getByRole('button', { name: 'Manufacturers' }))
    await waitFor(() => expect(mocks.refetchManufacturers).toHaveBeenCalledOnce())
    // Model the hook's update once the refreshed query result arrives.
    rerender(<ManagementData />)

    screen.getByText('New manufacturer')
    expect(mocks.listManufacturers).toHaveBeenCalledExactlyOnceWith({ fetchPolicy: 'SERVER_ONLY' })
  })

  it('keeps the existing table, explains a failed refresh and allows retry', async () => {
    const error = new Error('Network unavailable')
    mocks.listSuppliers.mockRejectedValueOnce(error)
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<ManagementData />)

    await user.click(screen.getByRole('button', { name: 'Suppliers' }))

    await waitFor(() => expect(logged).toHaveBeenCalledWith('Failed to reload the list:', error))
    screen.getByText('Surgical Supplies SA')
    expect(mocks.refetchSuppliers).not.toHaveBeenCalled()
    expect(screen.getByRole('alert').textContent).toContain('The displayed information may be outdated.')

    await user.click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() => expect(mocks.refetchSuppliers).toHaveBeenCalledOnce())
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('Sales Rep status', () => {
  it('shows each returned status and keeps inactive reps visible', async () => {
    list.users = [
      SALES_REPS[0],
      { ...SALES_REPS[0], id: 'inactive-rep', firstName: 'Inactive', lastName: 'Rep', active: false },
      { ...SALES_REPS[0], id: 'unknown-status', firstName: 'Unknown', lastName: 'Rep', active: undefined },
    ]
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<ManagementData />)
    await user.click(screen.getByRole('button', { name: 'Sales Reps' }))

    const rowFor = (name: string) => within(screen.getByText(name).closest('tr')!)
    expect(rowFor('Thandi Nkosi').getByText('Active').classList.contains('bg-emerald-50')).toBe(true)
    expect(rowFor('Inactive Rep').getByText('Inactive').classList.contains('bg-slate-100')).toBe(true)
    rowFor('Unknown Rep').getByText('Unknown')
  })

  it('shows deactivation and reactivation when returning to the Sales Reps tab', async () => {
    const user = userEvent.setup({ delay: null })
    const { rerender } = renderWithProviders(<ManagementData />)
    await user.click(screen.getByRole('button', { name: 'Sales Reps' }))
    screen.getByText('Active')

    for (const active of [false, true]) {
      await user.click(screen.getByRole('button', { name: 'Suppliers' }))
      mocks.listSalesReps.mockClear().mockImplementationOnce(async () => {
        list.users = [{ ...SALES_REPS[0], active }]
      })
      mocks.refetchSalesReps.mockClear()
      await user.click(screen.getByRole('button', { name: 'Sales Reps' }))
      await waitFor(() => expect(mocks.refetchSalesReps).toHaveBeenCalledOnce())
      rerender(<ManagementData />)

      screen.getByText(active ? 'Active' : 'Inactive')
      expect(screen.queryByText(active ? 'Inactive' : 'Active')).toBeNull()
      expect(mocks.listSalesReps).toHaveBeenCalledExactlyOnceWith({ fetchPolicy: 'SERVER_ONLY' })
      expect(mocks.deleteUser).not.toHaveBeenCalled()
    }
  })
})

describe('Adding records', () => {
  it('saves a new supplier with its manufacturer, currency, email and phone, then closes the pop-up', async () => {
    // delay: null skips the pause between keystrokes, which makes typing slow
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<ManagementData />)

    // Every supplier field filled in, with the manufacturer picked by name and the default ZAR changed
    await openAddForm(user, 'Suppliers')
    await user.type(field('Supplier Name *'), 'Cape Medical Supplies')
    await user.selectOptions(field('Manufacturer'), 'Medtronic')
    await user.clear(field('Currency'))
    await user.type(field('Currency'), 'USD')
    await user.type(field('Email'), 'sales@capemedical.co.za')
    await user.type(field('Phone'), '021 555 0199')
    await user.click(saveButton())

    // The pop-up closes once the supplier is saved
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Add New Supplier' })).toBeNull())
    expect(mocks.createSupplier).toHaveBeenCalledExactlyOnceWith({
      name: 'Cape Medical Supplies',
      manufacturerId: MANUFACTURER_ID,
      email: 'sales@capemedical.co.za',
      phone: '021 555 0199',
      currency: 'USD',
    })
  })

  // Each tab's required fields, and the fresh list load and refetch that should follow adding one
  it.each([
    { tab: 'Manufacturers', fields: { 'Name *': 'Olympus' }, load: 'listManufacturers', refetch: 'refetchManufacturers' },
    { tab: 'Suppliers', fields: { 'Supplier Name *': 'Cape Medical Supplies' }, load: 'listSuppliers', refetch: 'refetchSuppliers' },
    { tab: 'Locations', fields: { 'Location Name *': 'Cold Room' }, load: 'listInventoryLocations', refetch: 'refetchLocations' },
    {
      tab: 'Hospitals',
      fields: { 'Customer Code *': 'GSH-001', 'Hospital Name *': 'Groote Schuur Hospital' },
      load: 'listHospitals',
      refetch: 'refetchHospitals',
    },
  ] as const)('loads a fresh $tab list from the server after adding one', async ({ tab, fields, load, refetch }) => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<ManagementData />)

    await openAddForm(user, tab)
    // Ignore the tab-entry refresh so this assertion checks the refresh after saving.
    mocks[load].mockClear()
    mocks[refetch].mockClear()
    for (const [label, value] of Object.entries(fields)) await user.type(field(label), value)
    await user.click(saveButton())

    // Refetch alone hands back Data Connect's stored copy of the list, so a fresh one is loaded from the server first
    await waitFor(() => expect(mocks[refetch]).toHaveBeenCalledOnce())
    expect(mocks[load]).toHaveBeenCalledExactlyOnceWith({ fetchPolicy: 'SERVER_ONLY' })
    expect(mocks[load].mock.invocationCallOrder[0]).toBeLessThan(mocks[refetch].mock.invocationCallOrder[0])
  })

  it('saves names without the spaces around them, and stops a name that is only spaces', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<ManagementData />)

    // Spaces around the name are dropped before saving
    await openAddForm(user)
    await user.type(field('Name *'), '  Olympus  ')
    await user.click(saveButton())
    await waitFor(() => expect(mocks.createManufacturer).toHaveBeenCalledOnce())
    expect(mocks.createManufacturer).toHaveBeenCalledWith(expect.objectContaining({ name: 'Olympus' }))

    // A name of only spaces isn't saved, and the pop-up says why
    await openAddForm(user)
    await user.type(field('Name *'), '   ')
    await user.click(saveButton())
    expect((await screen.findByRole('alert')).textContent).toBe('Please fill in every field marked with *.')
    expect(mocks.createManufacturer).toHaveBeenCalledOnce()
    screen.getByRole('heading', { name: 'Add New Manufacturer' })
  })

  it("won't add a hospital with a customer code that is already used, whatever its letter case or spacing", async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<ManagementData />)

    // Tygerberg already has TYG-001, so the same code in lower case with spaces still counts
    await openAddForm(user, 'Hospitals')
    await user.type(field('Customer Code *'), ' tyg-001 ')
    await user.type(field('Hospital Name *'), 'Tygerberg Annex')
    await user.click(saveButton())

    // The pop-up names the hospital that already has the code, and nothing is saved
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Customer code TYG-001 is already used by Tygerberg Hospital.',
    )
    expect(mocks.createHospital).not.toHaveBeenCalled()
    screen.getByRole('heading', { name: 'Add New Hospital' })
  })

  it('shows a plain error inside the pop-up and keeps what was entered when the save fails', async () => {
    const saveError = new Error('permission denied for table manufacturer')
    mocks.createManufacturer.mockRejectedValueOnce(saveError)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<ManagementData />)

    await openAddForm(user)
    await user.type(field('Name *'), 'Olympus')
    await user.click(saveButton())

    // The message sits inside the pop-up, where it can be seen, and the database's own text only goes to the console
    expect((await screen.findByRole('alert')).textContent).toBe('Could not save the manufacturer. Please try again.')
    expect(screen.queryByText(/permission denied/)).toBeNull()
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), saveError)

    // The pop-up stays open with the name still filled in, ready to try again
    screen.getByRole('heading', { name: 'Add New Manufacturer' })
    expect(field('Name *').value).toBe('Olympus')
  })

  it('only saves once when Save Entity is double-clicked', async () => {
    // The save waits until the test lets it finish, so the button can be checked partway through
    let finishSave!: (result: { manufacturer_insert: { id: string } }) => void
    mocks.createManufacturer.mockReturnValueOnce(new Promise((resolve) => { finishSave = resolve }))
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<ManagementData />)

    await openAddForm(user)
    await user.type(field('Name *'), 'Olympus')
    await user.dblClick(saveButton())

    // While saving, the button can't be pressed again
    expect((saveButton() as HTMLButtonElement).disabled).toBe(true)

    // Once the save finishes, only one manufacturer was saved
    finishSave({ manufacturer_insert: { id: MANUFACTURER_ID } })
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Add New Manufacturer' })).toBeNull())
    expect(mocks.createManufacturer).toHaveBeenCalledOnce()
  })

  it.each(['Cancel', 'Close'])('closes without saving when %s is clicked, and reopens with an empty form', async (button) => {
    // The first save fails, so the pop-up is left with a name filled in and an error showing
    mocks.createManufacturer.mockRejectedValueOnce(new Error('Failed to fetch'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<ManagementData />)

    await openAddForm(user)
    await user.type(field('Name *'), 'Olympus')
    await user.click(saveButton())
    await screen.findByRole('alert')

    // Closing never saves, so only the failed attempt reached the save
    await user.click(screen.getByRole('button', { name: button }))
    expect(screen.queryByRole('heading', { name: 'Add New Manufacturer' })).toBeNull()
    expect(mocks.createManufacturer).toHaveBeenCalledOnce()

    // Reopening starts again with an empty name and no old error
    await openAddForm(user)
    expect(field('Name *').value).toBe('')
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('Deleting records', () => {
  it('asks first, then deletes and loads a fresh list from the server, and deletes nothing when the answer is no', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<ManagementData />)

    // Yes deletes Medtronic, after asking by name
    await user.click(screen.getByRole('button', { name: 'Delete Manufacturer' }))
    expect(window.confirm).toHaveBeenCalledWith('Are you sure you want to permanently delete "Medtronic"?')
    await waitFor(() => expect(mocks.refetchManufacturers).toHaveBeenCalledOnce())
    expect(mocks.deleteManufacturer).toHaveBeenCalledExactlyOnceWith({ id: MANUFACTURER_ID })

    // Refetch alone hands back Data Connect's stored copy of the list, so a fresh one is loaded from the server first
    expect(mocks.listManufacturers).toHaveBeenCalledExactlyOnceWith({ fetchPolicy: 'SERVER_ONLY' })
    expect(mocks.listManufacturers.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.refetchManufacturers.mock.invocationCallOrder[0],
    )

    // No deletes nothing
    vi.mocked(window.confirm).mockReturnValueOnce(false)
    await user.click(screen.getByRole('button', { name: 'Delete Manufacturer' }))
    expect(mocks.deleteManufacturer).toHaveBeenCalledOnce()
  })

  it('says a hospital with linked records cannot be deleted, without the extra text the server adds', async () => {
    // The server's guard stops the delete, and its message comes back with notes about the rollback
    const blockedError = new Error(
      'This hospital has records associated with it and cannot be deleted. (aborted)\n(rolled back)',
    )
    mocks.deleteHospital.mockRejectedValueOnce(blockedError)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<ManagementData />)

    await user.click(screen.getByRole('button', { name: 'Hospitals' }))
    await user.click(screen.getByRole('button', { name: 'Delete Hospital' }))

    // Only the plain sentence is shown, and the real error goes to the console
    expect((await screen.findByRole('alert')).textContent).toBe(
      'This hospital has records associated with it and cannot be deleted.',
    )
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), blockedError)
  })

  it('shows a plain message when a delete fails for any other reason', async () => {
    const deleteError = new Error('Failed to fetch')
    mocks.deleteSupplier.mockRejectedValueOnce(deleteError)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<ManagementData />)

    await user.click(screen.getByRole('button', { name: 'Suppliers' }))
    await user.click(screen.getByRole('button', { name: 'Delete Supplier' }))

    // The user is told what happened, and the error's own text only goes to the console
    expect((await screen.findByRole('alert')).textContent).toBe('Could not delete the supplier. Please try again.')
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), deleteError)
  })
})

// Each role only sees
describe('Access by role', () => {
  const TAB_NAMES = ['Manufacturers', 'Suppliers', 'Locations', 'Hospitals', 'Sales Reps']

  // The tab buttons shown, in order
  function visibleTabs() {
    return TAB_NAMES.filter((name) => screen.queryByRole('button', { name }))
  }

  it.each([
    {
      role: 'MANAGER',
      tabs: TAB_NAMES,
      loads: ['manufacturers', 'suppliers', 'locations', 'hospitals', 'salesReps'],
      add: null,
      remove: null,
    },
    {
      role: 'SUPPLIER_COORDINATOR',
      tabs: ['Manufacturers', 'Suppliers'],
      loads: ['manufacturers', 'suppliers'],
      add: 'Add New Manufacturer',
      remove: 'Delete Manufacturer',
    },
    { role: 'INVENTORY_CLERK', tabs: ['Locations'], loads: ['locations'], add: 'Add New Location', remove: 'Delete Location' },
    { role: 'SALES_REP', tabs: ['Hospitals'], loads: ['hospitals'], add: null, remove: null },
  ])('shows a $role only their tabs, opens on the first, and offers add/delete only where they manage', ({ role, tabs, loads, add, remove }) => {
    renderWithProviders(<ManagementData />, { role })

    expect(visibleTabs()).toEqual(tabs)
    // Lists for hidden tabs are never requested, as the server would refuse them
    expect(Object.entries(list.enabled).filter(([, enabled]) => enabled).map(([name]) => name)).toEqual(loads)

    if (add) screen.getByRole('button', { name: add })
    else expect(screen.queryByRole('button', { name: /^Add New/ })).toBeNull()
    if (remove) screen.getByRole('button', { name: remove })
    else expect(screen.queryByRole('button', { name: /^Delete/ })).toBeNull()
  })

  it("doesn't offer to add sales reps, but lets an admin delete one", async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<ManagementData />)

    await user.click(screen.getByRole('button', { name: 'Sales Reps' }))
    screen.getByText('Thandi Nkosi')
    expect(screen.queryByRole('button', { name: 'Add New Sales Rep' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Delete Sales Rep' }))
    await waitFor(() => expect(mocks.deleteUser).toHaveBeenCalledExactlyOnceWith({ id: SALES_REP_ID }))
  })
})
