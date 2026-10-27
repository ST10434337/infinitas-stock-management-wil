import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '../../../test/utils'
import OrdersList from './OrdersList'

const PENDING_ORDER_ID = '1b3d5f7a-9c0e-4a2b-8d4f-6b8d0f2a4c51'

// What ListSalesReps returns: every user with the Sales Rep role, active or not
const SALES_REPS = [
  { id: 'rep-1', firstName: 'Thandi', lastName: 'Nkosi', email: 'thandi@example.com', username: null, active: true },
  { id: 'rep-2', firstName: 'Pieter', lastName: 'Botha', email: 'pieter@example.com', username: null, active: false },
  { id: 'rep-3', firstName: 'Sipho', lastName: 'Dlamini', email: 'sipho@example.com', username: null, active: true },
]

// A pending order for Thandi with lines of 4 and 8 units, a delivery date and notes
const PENDING_ORDER = {
  id: PENDING_ORDER_ID,
  orderNumber: 'ORD-2026-0042',
  status: 'PENDING',
  contactPerson: null,
  salesRep: 'Thandi Nkosi',
  warehouse: null,
  deliveryDate: '2026-10-15',
  subtotal: 200,
  tax: 30,
  total: 230,
  notes: 'Deliver to ward 3',
  createdAt: '2026-09-20T08:00:00Z',
  hospital: { id: 'hospital-1', name: 'Tygerberg Hospital' },
  createdBy: { id: 'user-9', firstName: 'Anna', lastName: 'Smit' },
  salesRepUser: { id: 'rep-1', firstName: 'Thandi', lastName: 'Nkosi' },
  items: [{ quantity: 4 }, { quantity: 8 }],
}

// An order for Pieter, who is no longer an active rep
const INACTIVE_REP_ORDER = {
  ...PENDING_ORDER,
  id: '2c4e6a8b-0d1f-4b3c-9e5a-7c9e1a3b5d52',
  orderNumber: 'ORD-2026-0043',
  salesRep: 'Pieter Botha',
  salesRepUser: { id: 'rep-2', firstName: 'Pieter', lastName: 'Botha' },
}

// An older order that only kept its rep's name, from before orders were linked to users
const NAME_ONLY_ORDER = {
  ...PENDING_ORDER,
  id: '3d5f7b9c-1e2a-4c4d-8f6b-8d0f2b4c6e53',
  orderNumber: 'ORD-2026-0044',
  salesRep: 'Old Rep Name',
  salesRepUser: null,
}

// A confirmed order, a status the page used to show as Pending
const CONFIRMED_ORDER = {
  ...PENDING_ORDER,
  id: '4e6a8c0d-2f3b-4d5e-9a7c-9e1a3c5d7f54',
  orderNumber: 'ORD-2026-0045',
  status: 'CONFIRMED',
}

// An order that has already been cancelled
const CANCELLED_ORDER = {
  ...PENDING_ORDER,
  id: '5f7b9d1e-3a4c-4e6f-8b8d-0f2b4d6e8a55',
  orderNumber: 'ORD-2026-0046',
  status: 'CANCELLED',
}

// The orders the mocked list returns, which each test can change
const list = vi.hoisted(() => ({ orders: [] as unknown[] }))

// Stand-ins for the order list's refetch, the fresh list load and the update's mutateAsync
const mocks = vi.hoisted(() => ({
  refetchOrders: vi.fn(),
  listOrders: vi.fn(),
  updateOrderDetails: vi.fn(),
}))

vi.mock('@dataconnect/generated/react', () => ({
  useListOrders: () => ({ data: { orders: list.orders }, isLoading: false, error: null, refetch: mocks.refetchOrders }),
  useListSalesReps: () => ({ data: { users: SALES_REPS } }),
  useUpdateOrderDetails: () => ({ mutateAsync: mocks.updateOrderDetails }),
}))

// The fresh list load is called directly rather than through a hook, so only it is replaced
vi.mock('@dataconnect/generated', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@dataconnect/generated')>()),
  listOrders: mocks.listOrders,
}))

// Each row has its own Edit button, so take the one in the row for this order number
function editButtonFor(orderNumber: string) {
  const row = screen.getByText(orderNumber).closest('tr')!
  return within(row).getByRole('button', { name: 'Edit Order' })
}

// The popup's labels aren't linked to their fields, and the table has headings with the same words, so match the label itself
function editField(label: string) {
  const input = screen.getByText(label, { selector: 'label' }).parentElement?.querySelector('input, select, textarea')
  if (!input) throw new Error(`No field found next to the label "${label}"`)
  return input as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
}

// The text of every choice in a dropdown, in order
function optionNames(select: HTMLElement) {
  return Array.from((select as HTMLSelectElement).options).map((option) => option.textContent)
}

beforeEach(() => {
  list.orders = [PENDING_ORDER]
  mocks.refetchOrders.mockReset().mockResolvedValue({ data: { orders: [] } })
  mocks.listOrders.mockReset().mockResolvedValue({ data: { orders: [] } })
  mocks.updateOrderDetails.mockReset().mockResolvedValue({ order_update: { id: PENDING_ORDER_ID } })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Edit Order', () => {
  it("saves the order's new status, sales rep, delivery date and notes, then loads a fresh list from the server", async () => {
    // delay: null skips the pause between keystrokes, which makes typing slow
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<OrdersList />)

    // The popup opens on the order's current values
    await user.click(editButtonFor('ORD-2026-0042'))
    screen.getByRole('heading', { name: 'Edit Order ORD-2026-0042' })
    expect(editField('Status').value).toBe('PENDING')
    expect(editField('Sales Representative *').value).toBe('rep-1')
    expect(editField('Delivery Date').value).toBe('2026-10-15')
    expect(editField('Order Notes').value).toBe('Deliver to ward 3')

    // Every field is changed, with the new rep picked by name
    await user.selectOptions(editField('Status'), 'CONFIRMED')
    await user.selectOptions(editField('Sales Representative *'), 'Sipho Dlamini')
    await user.clear(editField('Delivery Date'))
    await user.type(editField('Delivery Date'), '2026-11-01')
    await user.clear(editField('Order Notes'))
    await user.type(editField('Order Notes'), 'Call before delivery')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    // The popup closes once the changes are saved
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Edit Order ORD-2026-0042' })).toBeNull())

    // The rep is saved by user id, with their name kept too for older screens that only read the name
    expect(mocks.updateOrderDetails).toHaveBeenCalledExactlyOnceWith({
      id: PENDING_ORDER_ID,
      status: 'CONFIRMED',
      salesRepUserId: 'rep-3',
      salesRep: 'Sipho Dlamini',
      deliveryDate: '2026-11-01',
      notes: 'Call before delivery',
    })

    // Refetch alone hands back Data Connect's stored copy of the list, so a fresh one is loaded from the server first
    expect(mocks.listOrders).toHaveBeenCalledExactlyOnceWith({ fetchPolicy: 'SERVER_ONLY' })
    expect(mocks.refetchOrders).toHaveBeenCalledOnce()
    expect(mocks.listOrders.mock.invocationCallOrder[0]).toBeLessThan(mocks.refetchOrders.mock.invocationCallOrder[0])
  })

  it('shows a clean error and keeps the popup open with what was entered when the changes cannot be saved', async () => {
    const saveError = new Error('permission denied for table order')
    mocks.updateOrderDetails.mockRejectedValueOnce(saveError)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<OrdersList />)

    await user.click(editButtonFor('ORD-2026-0042'))
    await user.selectOptions(editField('Sales Representative *'), 'Sipho Dlamini')
    await user.clear(editField('Order Notes'))
    await user.type(editField('Order Notes'), 'Call before delivery')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    // The user gets a plain message and the database's own text only goes to the console
    expect((await screen.findByRole('alert')).textContent).toBe('Could not update the order. Please try again.')
    expect(screen.queryByText(/permission denied/)).toBeNull()
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), saveError)

    // The popup stays open with what was entered, and nothing changed so the list isn't reloaded
    screen.getByRole('heading', { name: 'Edit Order ORD-2026-0042' })
    expect(editField('Sales Representative *').value).toBe('rep-3')
    expect(editField('Order Notes').value).toBe('Call before delivery')
    expect(mocks.listOrders).not.toHaveBeenCalled()
  })

  it('treats a save that finds no order as a failure', async () => {
    // The order was deleted in the meantime, so the update finds nothing to change rather than failing
    mocks.updateOrderDetails.mockResolvedValueOnce({ order_update: null })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<OrdersList />)

    await user.click(editButtonFor('ORD-2026-0042'))
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    // Nothing was saved, so the user is told so instead of the popup closing as if it worked
    expect((await screen.findByRole('alert')).textContent).toBe('Could not update the order. Please try again.')
    screen.getByRole('heading', { name: 'Edit Order ORD-2026-0042' })
    expect(mocks.listOrders).not.toHaveBeenCalled()
  })

  it.each(['Cancel', 'Close'])('closes without saving when %s is clicked, and reopens clean', async (button) => {
    // The first save fails, so the popup is left with an error and changed values
    mocks.updateOrderDetails.mockRejectedValueOnce(new Error('Failed to fetch'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<OrdersList />)

    await user.click(editButtonFor('ORD-2026-0042'))
    await user.selectOptions(editField('Sales Representative *'), 'Sipho Dlamini')
    await user.clear(editField('Order Notes'))
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    await screen.findByRole('alert')

    // Closing never saves, so only the failed attempt reached the update
    await user.click(screen.getByRole('button', { name: button }))
    expect(screen.queryByRole('heading', { name: 'Edit Order ORD-2026-0042' })).toBeNull()
    expect(mocks.updateOrderDetails).toHaveBeenCalledOnce()

    // Reopening shows the order's real values again and no old error
    await user.click(editButtonFor('ORD-2026-0042'))
    expect(editField('Status').value).toBe('PENDING')
    expect(editField('Sales Representative *').value).toBe('rep-1')
    expect(editField('Delivery Date').value).toBe('2026-10-15')
    expect(editField('Order Notes').value).toBe('Deliver to ward 3')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('offers only active reps, keeps an inactive current rep, and needs a rep to save', async () => {
    list.orders = [PENDING_ORDER, INACTIVE_REP_ORDER, NAME_ONLY_ORDER]
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<OrdersList />)

    // Thandi's order offers only the active reps, so Pieter can't be picked
    await user.click(editButtonFor('ORD-2026-0042'))
    expect(optionNames(editField('Sales Representative *'))).toEqual(['Select sales rep…', 'Thandi Nkosi', 'Sipho Dlamini'])
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    // Pieter is no longer active, but his order still starts on him so saving without touching the rep keeps him
    await user.click(editButtonFor('ORD-2026-0043'))
    expect(editField('Sales Representative *').value).toBe('rep-2')
    expect(optionNames(editField('Sales Representative *'))).toEqual([
      'Select sales rep…',
      'Pieter Botha (inactive)',
      'Thandi Nkosi',
      'Sipho Dlamini',
    ])
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    // An older order with only a name has no linked rep, so one must be picked before it can be saved
    await user.click(editButtonFor('ORD-2026-0044'))
    expect(editField('Sales Representative *').value).toBe('')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(mocks.updateOrderDetails).not.toHaveBeenCalled()
  })

  it('saves a cleared delivery date and cleared notes as empty', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<OrdersList />)

    await user.click(editButtonFor('ORD-2026-0042'))
    await user.clear(editField('Delivery Date'))
    await user.clear(editField('Order Notes'))
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Edit Order ORD-2026-0042' })).toBeNull())

    // Empty fields are sent as null, which clears them, since leaving them out would keep the old date and notes
    expect(mocks.updateOrderDetails).toHaveBeenCalledExactlyOnceWith({
      id: PENDING_ORDER_ID,
      status: 'PENDING',
      salesRepUserId: 'rep-1',
      salesRep: 'Thandi Nkosi',
      deliveryDate: null,
      notes: null,
    })
  })

  it("can't cancel an order, and keeps an already cancelled order's status locked", async () => {
    list.orders = [PENDING_ORDER, CANCELLED_ORDER]
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<OrdersList />)

    // Cancelling here would leave the order's stock taken, so it isn't offered
    await user.click(editButtonFor('ORD-2026-0042'))
    expect(optionNames(editField('Status'))).toEqual(['Pending', 'Confirmed', 'Shipped', 'Delivered'])
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    // Moving a cancelled order back would need its stock taken again, so its status is locked but its other details can still change
    await user.click(editButtonFor('ORD-2026-0046'))
    expect(editField('Status').value).toBe('CANCELLED')
    expect((editField('Status') as HTMLSelectElement).disabled).toBe(true)
    await user.clear(editField('Order Notes'))
    await user.type(editField('Order Notes'), 'Hospital cancelled by phone')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Edit Order ORD-2026-0046' })).toBeNull())
    expect(mocks.updateOrderDetails).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ id: CANCELLED_ORDER.id, status: 'CANCELLED', notes: 'Hospital cancelled by phone' }),
    )
  })
})

describe('Orders list', () => {
  beforeEach(() => {
    list.orders = [PENDING_ORDER, CONFIRMED_ORDER, CANCELLED_ORDER]
  })

  it('links each View action to that order detail page', () => {
    renderWithProviders(<OrdersList />)
    for (const order of [PENDING_ORDER, CONFIRMED_ORDER, CANCELLED_ORDER]) {
      const row = screen.getByText(order.orderNumber).closest('tr')!
      expect(within(row).getByRole('link', { name: 'View' })).toHaveAttribute('href', `/orders/${order.id}`)
    }
  })

  it('uses the real order statuses in the badges, the filter and the active orders count', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<OrdersList />)

    // A confirmed order is shown as Confirmed rather than being mixed up with pending ones
    const confirmedRow = screen.getByText('ORD-2026-0045').closest('tr')!
    within(confirmedRow).getByText('Confirmed')

    // The filter only offers statuses an order can really have
    const statusFilter = screen.getByRole('combobox')
    expect(optionNames(statusFilter)).toEqual(['All Status', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'])

    // Pending and confirmed orders are both still active, while the cancelled one isn't
    const activeCard = screen.getByText('Active Orders').parentElement!
    within(activeCard).getByText('2')
    within(activeCard).getByText('Pending, Confirmed, Shipped')

    // Filtering by Confirmed shows only the confirmed order
    await user.selectOptions(statusFilter, 'Confirmed')
    screen.getByText('ORD-2026-0045')
    expect(screen.queryByText('ORD-2026-0042')).toBeNull()
    expect(screen.queryByText('ORD-2026-0046')).toBeNull()
  })

  it("shows the linked rep's name, then the saved name, then whoever created the order", () => {
    list.orders = [
      // The saved name is out of date, so the linked rep's current name is shown instead
      { ...PENDING_ORDER, salesRep: 'Thandi N.' },
      NAME_ONLY_ORDER,
      // No rep at all, so whoever created the order is shown
      { ...PENDING_ORDER, id: '6a8c0e2f-4b5d-4f7a-8c9e-1a3c5e7f9b56', orderNumber: 'ORD-2026-0047', salesRep: null, salesRepUser: null },
    ]
    renderWithProviders(<OrdersList />)

    // Find the Sales Rep cell by its column heading, so this still works when columns change
    const salesRepColumn = screen.getAllByRole('columnheader').findIndex((heading) => heading.textContent === 'Sales Rep')
    const salesRepFor = (orderNumber: string) =>
      (screen.getByText(orderNumber).closest('tr') as HTMLTableRowElement).cells[salesRepColumn].textContent

    expect(salesRepFor('ORD-2026-0042')).toBe('Thandi Nkosi')
    expect(salesRepFor('ORD-2026-0044')).toBe('Old Rep Name')
    expect(salesRepFor('ORD-2026-0047')).toBe('Anna Smit')
  })

  it('has no Items column', () => {
    renderWithProviders(<OrdersList />)

    // Items was always empty, so the column was taken off the page
    expect(screen.getAllByRole('columnheader').map((heading) => heading.textContent)).toEqual([
      'Order',
      'Hospital',
      'Date',
      'Status',
      'Total (ZAR)',
      'Sales Rep',
      'Actions',
    ])
  })
})

// Managers look at orders, while admins and sales reps also create and edit them 
describe('OrdersList by role', () => {
  it.each([
    ['ADMIN', true],
    ['SALES_REP', true],
    ['MANAGER', false],
  ])('offers a %s Create Order and Edit Order: %s', (role, offered) => {
    renderWithProviders(<OrdersList />, { role })

    expect(!!screen.queryByRole('link', { name: /Create Order/ })).toBe(offered)
    expect(screen.queryAllByTitle('Edit Order').length > 0).toBe(offered)
  })
})

