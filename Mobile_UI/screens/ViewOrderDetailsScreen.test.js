import { Alert } from 'react-native'
import { screen, userEvent, waitFor, within } from '@testing-library/react-native' // (Callstack, n.d.)
import ViewOrderDetailsScreen from './ViewOrderDetailsScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

const ORDER_ID = '1b3d5f7a-9c0e-4a2b-8d4f-6b8d0f2a4c51'
const INACTIVE_REP_ORDER_ID = '2c4e6a8b-0d1f-4b3c-9e5a-7c9e1a3b5d52'
const BARE_ORDER_ID = '3d5f7b9c-1e2a-4c4d-8f6b-8d0f2b4c6e53'
const CANCELLED_ORDER_ID = '4e6a8c0d-2f3b-4d5e-9a7c-9e1a3c5d7f54'

// What ListSalesReps returns: every user with the Sales Rep role, active or not
const mockSalesReps = [
  { id: 'rep-1', firstName: 'Thandi', lastName: 'Nkosi', email: 'thandi@example.com', username: null, active: true },
  { id: 'rep-2', firstName: 'Pieter', lastName: 'Botha', email: 'pieter@example.com', username: null, active: false },
  { id: 'rep-3', firstName: 'Sipho', lastName: 'Dlamini', email: 'sipho@example.com', username: null, active: true },
  { id: 'rep-4', firstName: 'Lerato', lastName: 'Mokoena', email: 'lerato@example.com', username: null, active: false },
]

// A pending order for Thandi as ListOrders returns it, with lines of 4 and 8 units, a delivery date and notes
const ORDER = {
  id: ORDER_ID,
  orderNumber: 'ORD-2026-0042',
  status: 'PENDING',
  contactPerson: null,
  salesRep: 'Thandi Nkosi',
  warehouse: null,
  deliveryDate: '2026-11-15',
  subtotal: 200,
  tax: 30,
  total: 230,
  notes: 'Deliver to ward 3',
  createdAt: '2026-10-01T08:00:00Z',
  hospital: { id: 'hospital-1', name: 'Tygerberg Hospital' },
  // Whoever created the order, who is not its sales rep
  createdBy: { id: 'user-9', firstName: 'Anna', lastName: 'Smit' },
  salesRepUser: { id: 'rep-1', firstName: 'Thandi', lastName: 'Nkosi' },
  items: [{ quantity: 4 }, { quantity: 8 }],
}

// An order for Pieter, who is no longer an active rep
const INACTIVE_REP_ORDER = {
  ...ORDER,
  id: INACTIVE_REP_ORDER_ID,
  orderNumber: 'ORD-2026-0043',
  salesRep: 'Pieter Botha',
  salesRepUser: { id: 'rep-2', firstName: 'Pieter', lastName: 'Botha' },
}

// An order with no rep, delivery date or notes
const BARE_ORDER = {
  ...ORDER,
  id: BARE_ORDER_ID,
  orderNumber: 'ORD-2026-0044',
  salesRep: null,
  salesRepUser: null,
  deliveryDate: null,
  notes: null,
}

const CANCELLED_ORDER = {
  ...ORDER,
  id: CANCELLED_ORDER_ID,
  orderNumber: 'ORD-2026-0045',
  status: 'CANCELLED',
}

// The details screen is only given an id, so it has to find its order among the others in the list
const ORDERS = [INACTIVE_REP_ORDER, ORDER, BARE_ORDER, CANCELLED_ORDER]

// What useListOrders returns, set by renderScreen, plus stand-ins for its refetch, the server read and the update
const mockQuery = { current: undefined }
const mockRefetch = jest.fn()
const mockListOrders = jest.fn()
const mockUpdateOrderDetails = jest.fn()

jest.mock('@dataconnect/generated/react', () => ({ // (Firebase, n.d.)
  useListOrders: () => mockQuery.current,
  useListSalesReps: () => ({ data: { users: mockSalesReps } }),
  useUpdateOrderDetails: () => ({ mutateAsync: (...args) => mockUpdateOrderDetails(...args) }),
}))

jest.mock('@dataconnect/generated', () => ({
  listOrders: (...args) => mockListOrders(...args),
}))

// Jest can't load Firebase's ESM build, so only the one value the screen uses is supplied
jest.mock('firebase/data-connect', () => ({ QueryFetchPolicy: { SERVER_ONLY: 'SERVER_ONLY' } }))

function setOrders(orders) {
  mockQuery.current = { data: { orders }, isPending: false, error: null, refetch: mockRefetch }
}

function renderScreen(orderId) {
  return renderWithProviders(
    <ViewOrderDetailsScreen navigation={createNavigation()} route={{ params: { orderId } }} />,
  )
}

function textOf(element) {
  return [element.props.children].flat().join('')
}

// Every text line on the screen in order, leaving out icon glyphs
function textLines() {
  return screen
    .queryAllByText(/./)
    .map(textOf)
    .filter((line) => /[A-Za-z0-9—]/.test(line))
}

// The details from the first card's title down to the Edit Order button
function detailLines() {
  const lines = textLines()
  return lines.slice(lines.indexOf('Customer Information'), lines.indexOf('Edit Order'))
}

// The value shown beside a label
function detail(label) {
  const lines = textLines()
  return lines[lines.indexOf(label) + 1]
}

// The fields that can be changed, by their labels
function editableFields() {
  return screen.getAllByLabelText(/./).map((field) => field.props.accessibilityLabel)
}

// Opens a pop-up list and reads its options (the only buttons without their own label), then closes it with the first option
async function optionsOf(user, label) {
  await user.press(screen.getByRole('button', { name: label }))
  const options = screen.getAllByRole('button').filter((button) => !button.props.accessibilityLabel)
  const names = options.map((option) => textOf(within(option).getByText(/\w/)))
  await user.press(options[0])
  return names
}

async function choose(user, label, option) {
  await user.press(screen.getByRole('button', { name: label }))
  await user.press(screen.getByRole('button', { name: option }))
}

async function replaceText(user, label, text) {
  await user.clear(screen.getByLabelText(label))
  if (text) await user.paste(screen.getByLabelText(label), text)
}

beforeEach(() => {
  setOrders(ORDERS)
  mockRefetch.mockReset().mockResolvedValue({})
  mockListOrders.mockReset().mockResolvedValue({ data: { orders: ORDERS } })
  mockUpdateOrderDetails.mockReset().mockResolvedValue({ order_update: { id: ORDER_ID } })
  jest.spyOn(Alert, 'alert').mockImplementation(() => {})
})

afterEach(() => {
  jest.restoreAllMocks()
})

describe('ViewOrderDetailsScreen', () => {
  it('shows the real details of the order whose id it was given', () => {
    renderScreen(ORDER_ID)

    screen.getByText('Pending')
    // The rep is shown once, the order's creator and the never-filled Contact Person are not shown
    expect(detailLines()).toEqual([
      'Customer Information',
      'Hospital',
      'Tygerberg Hospital',
      'Sales Representative',
      'Thandi Nkosi',
      'Order Information',
      'Order Number',
      'ORD-2026-0042',
      'Order Date',
      '01 Oct 2026',
      'Delivery Date',
      '15 Nov 2026',
      'Notes',
      'Deliver to ward 3',
      'Items',
      '2 line items · 12 units',
      'Subtotal',
      'R 200.00',
      'Tax',
      'R 30.00',
      'Total',
      'R 230.00',
    ])
  })

  it('shows — for a missing sales rep, delivery date and notes', () => {
    renderScreen(BARE_ORDER_ID)

    expect(detail('Sales Representative')).toBe('—')
    expect(detail('Delivery Date')).toBe('—')
    expect(detail('Notes')).toBe('—')
  })

  describe('editing', () => {
    it('turns only the status, sales rep, delivery date and notes into fields, starting on the saved values', async () => {
      const user = userEvent.setup()
      renderScreen(ORDER_ID)

      await user.press(screen.getByText('Edit Order'))

      expect(editableFields()).toEqual(['Status', 'Sales Representative', 'Delivery Date', 'Notes'])
      within(screen.getByRole('button', { name: 'Status' })).getByText('Pending')
      within(screen.getByRole('button', { name: 'Sales Representative' })).getByText('Thandi Nkosi')
      expect(screen.getByLabelText('Delivery Date').props.value).toBe('2026-11-15')
      expect(screen.getByLabelText('Notes').props.value).toBe('Deliver to ward 3')
      // Everything else is still plain text
      expect(detail('Order Number')).toBe('ORD-2026-0042')
      expect(detail('Hospital')).toBe('Tygerberg Hospital')
      expect(detail('Total')).toBe('R 230.00')
    })

    it('offers Pending, Confirmed, Shipped and Delivered, but not Cancelled', async () => {
      const user = userEvent.setup()
      renderScreen(ORDER_ID)
      await user.press(screen.getByText('Edit Order'))

      // Cancelling here would leave the order's stock taken
      expect(await optionsOf(user, 'Status')).toEqual(['Pending', 'Confirmed', 'Shipped', 'Delivered'])
    })

    it("locks a cancelled order's status, while its other details can still be saved", async () => {
      const user = userEvent.setup()
      renderScreen(CANCELLED_ORDER_ID)

      await user.press(screen.getByText('Edit Order'))

      expect(screen.queryByRole('button', { name: 'Status' })).toBeNull()
      screen.getByText('Cancelled')

      await replaceText(user, 'Notes', 'Hospital cancelled by phone')
      await user.press(screen.getByText('Save Changes'))

      await waitFor(() => expect(mockUpdateOrderDetails).toHaveBeenCalledTimes(1))
      expect(mockUpdateOrderDetails).toHaveBeenCalledWith(
        expect.objectContaining({ id: CANCELLED_ORDER_ID, status: 'CANCELLED', notes: 'Hospital cancelled by phone' }),
      )
    })

    it('offers active reps by name, and keeps the current rep as (inactive) once they are no longer active', async () => {
      const user = userEvent.setup()
      renderScreen(INACTIVE_REP_ORDER_ID)
      await user.press(screen.getByText('Edit Order'))

      // Lerato is also inactive but isn't this order's rep, so she isn't offered
      expect(await optionsOf(user, 'Sales Representative')).toEqual([
        'Pieter Botha (inactive)',
        'Thandi Nkosi',
        'Sipho Dlamini',
      ])
    })

    it('needs a rep picked before saving an order that has none', async () => {
      const user = userEvent.setup()
      renderScreen(BARE_ORDER_ID)

      await user.press(screen.getByText('Edit Order'))
      await user.press(screen.getByText('Save Changes'))

      expect(Alert.alert).toHaveBeenCalledWith('Missing Information', 'Please select a sales representative.')
      expect(mockUpdateOrderDetails).not.toHaveBeenCalled()
    })

    it('saves the changes in one update, reloads from the server and shows the saved values', async () => {
      // The list read after saving has the order as it was saved
      const savedOrder = {
        ...ORDER,
        status: 'SHIPPED',
        salesRep: 'Sipho Dlamini',
        salesRepUser: { id: 'rep-3', firstName: 'Sipho', lastName: 'Dlamini' },
        deliveryDate: '2026-12-01',
        notes: 'Call before delivery',
      }
      mockRefetch.mockImplementation(async () => setOrders([INACTIVE_REP_ORDER, savedOrder, BARE_ORDER, CANCELLED_ORDER]))
      const user = userEvent.setup()
      renderScreen(ORDER_ID)

      await user.press(screen.getByText('Edit Order'))
      await choose(user, 'Status', 'Shipped')
      await choose(user, 'Sales Representative', 'Sipho Dlamini')
      await replaceText(user, 'Delivery Date', '2026-12-01')
      // Spaces around the notes are not saved
      await replaceText(user, 'Notes', '  Call before delivery ')
      await user.press(screen.getByText('Save Changes'))

      await waitFor(() => expect(Alert.alert).toHaveBeenCalledWith('Success', 'Order has been updated.'))
      // The rep is saved by user id, with their name kept too for screens that only read the name
      expect(mockUpdateOrderDetails).toHaveBeenCalledTimes(1)
      expect(mockUpdateOrderDetails).toHaveBeenCalledWith({
        id: ORDER_ID,
        status: 'SHIPPED',
        salesRepUserId: 'rep-3',
        salesRep: 'Sipho Dlamini',
        deliveryDate: '2026-12-01',
        notes: 'Call before delivery',
      })
      // Refetch alone hands back Data Connect's earlier copy, so the list is read from the server first
      expect(mockListOrders).toHaveBeenCalledWith({ fetchPolicy: 'SERVER_ONLY' })
      expect(mockListOrders.mock.invocationCallOrder[0]).toBeLessThan(mockRefetch.mock.invocationCallOrder[0])

      // Back to the details, showing what was saved
      expect(screen.queryByText('Save Changes')).toBeNull()
      screen.getByText('Shipped')
      expect(detail('Sales Representative')).toBe('Sipho Dlamini')
      expect(detail('Delivery Date')).toBe('01 Dec 2026')
      expect(detail('Notes')).toBe('Call before delivery')
    })

    it.each(['31/12/2026', '2026-02-30'])('does not save a delivery date of %p', async (deliveryDate) => {
      const user = userEvent.setup()
      renderScreen(ORDER_ID)

      await user.press(screen.getByText('Edit Order'))
      await replaceText(user, 'Delivery Date', deliveryDate)
      await user.press(screen.getByText('Save Changes'))

      expect(Alert.alert).toHaveBeenCalledWith('Invalid Information', 'Delivery Date must be a real date written as YYYY-MM-DD.')
      expect(mockUpdateOrderDetails).not.toHaveBeenCalled()
    })

    it('clears the delivery date and notes by sending null when they are left blank', async () => {
      const user = userEvent.setup()
      renderScreen(ORDER_ID)

      await user.press(screen.getByText('Edit Order'))
      await replaceText(user, 'Delivery Date', '')
      // Spaces alone count as no notes
      await replaceText(user, 'Notes', '   ')
      await user.press(screen.getByText('Save Changes'))

      // null clears them, whereas leaving them out would keep the old date and notes
      await waitFor(() => expect(mockUpdateOrderDetails).toHaveBeenCalledTimes(1))
      expect(mockUpdateOrderDetails).toHaveBeenCalledWith({
        id: ORDER_ID,
        status: 'PENDING',
        salesRepUserId: 'rep-1',
        salesRep: 'Thandi Nkosi',
        deliveryDate: null,
        notes: null,
      })
    })

    it.each([
      ['the update fails', () => mockUpdateOrderDetails.mockRejectedValueOnce(new Error('permission denied for table order'))],
      // The order was deleted in the meantime, so the update finds nothing to change rather than failing
      ['the update finds no order', () => mockUpdateOrderDetails.mockResolvedValueOnce({ order_update: null })],
    ])('stays in edit mode with what was entered when %s', async (_, failSave) => {
      failSave()
      const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
      const user = userEvent.setup()
      renderScreen(ORDER_ID)

      await user.press(screen.getByText('Edit Order'))
      await replaceText(user, 'Notes', 'Call before delivery')
      await user.press(screen.getByText('Save Changes'))

      // The user gets a plain message and the real error only goes to the console
      await waitFor(() => expect(Alert.alert).toHaveBeenCalledWith('Error', 'Could not update the order. Please try again.'))
      expect(consoleError).toHaveBeenCalledWith(expect.any(String), expect.any(Error))
      expect(JSON.stringify(Alert.alert.mock.calls)).not.toContain('permission denied')
      screen.getByText('Save Changes')
      expect(screen.getByLabelText('Notes').props.value).toBe('Call before delivery')
      // Nothing changed, so nothing is reloaded
      expect(mockListOrders).not.toHaveBeenCalled()
    })

    it('throws away unsaved changes on Cancel, so the next edit starts from the saved values', async () => {
      const user = userEvent.setup()
      renderScreen(ORDER_ID)

      await user.press(screen.getByText('Edit Order'))
      await choose(user, 'Status', 'Delivered')
      await replaceText(user, 'Notes', 'Not saved')
      await user.press(screen.getByText('Cancel'))

      expect(mockUpdateOrderDetails).not.toHaveBeenCalled()
      screen.getByText('Pending')
      expect(detail('Notes')).toBe('Deliver to ward 3')

      await user.press(screen.getByText('Edit Order'))
      within(screen.getByRole('button', { name: 'Status' })).getByText('Pending')
      expect(screen.getByLabelText('Notes').props.value).toBe('Deliver to ward 3')
    })
  })
})
// Managers look at an order, while admins and sales reps also edit it
describe('ViewOrderDetailsScreen by role', () => {
  it.each([
    ['ADMIN', true],
    ['SALES_REP', true],
    ['MANAGER', false],
  ])('offers a %s Edit Order: %s', (role, offered) => {
    renderWithProviders(
      <ViewOrderDetailsScreen navigation={createNavigation()} route={{ params: { orderId: ORDER_ID } }} />,
      { role },
    )

    screen.getByText('Back to Orders')
    expect(screen.queryByText('Edit Order') !== null).toBe(offered)
  })
})
/*
Callstack. n.d. Queries. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api/queries [Accessed 2 October 2026].
Firebase. n.d. Use generated web SDKs. [Online]. Available at: https://firebase.google.com/docs/sql-connect/web-sdk [Accessed 2 October 2026].
*/