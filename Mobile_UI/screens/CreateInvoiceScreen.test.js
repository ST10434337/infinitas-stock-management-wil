import { Alert } from 'react-native'
import { screen, userEvent, waitFor, within } from '@testing-library/react-native' // (Callstack, n.d.)
import CreateInvoiceScreen from './CreateInvoiceScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

const HOSPITAL_ID = '1d3f5a7c-9e0b-4c2d-8f4a-6b8d0f2a4c11'
const ORDER_ID = '7b9d1f3a-5c6e-4a8b-9c0d-2e4f6a8b0c21'
const PANADO_ID = '2e4a6b8d-0f1c-4d3e-9a5b-7c9e1a3b5d12'
const BETADINE_ID = '3f5b7c9e-1a2d-4e4f-8b6c-8d0f2b4c6e13'
const GAUZE_ID = '4a6c8d0f-2b3e-4f5a-9c7d-9e1a3c5d7f14'
const INVOICE_ID = '5b7d9e1a-3c4f-4a6b-8d8e-0f2b4d6e8a15'
const INVOICE_NUMBER = 'INV-2026-0042'

// What GetInvoiceFormData returns: hospitals, every order with its hospital and status, and the active products
// The hospital each test picks is listed second, so a form that always sent the first would be caught
const mockFormData = {
  hospitals: [
    { id: '6c8e0f2b-4d5a-4b7c-9e9f-1a3c5e7f9b16', name: 'Groote Schuur Hospital', customerCode: 'GSH-001' },
    { id: HOSPITAL_ID, name: 'Tygerberg Hospital', customerCode: 'TYG-001' },
  ],
  orders: [
    { id: ORDER_ID, orderNumber: 'ORD-2026-0042', status: 'PENDING', total: 230, hospital: { id: HOSPITAL_ID, name: 'Tygerberg Hospital' } },
    // Tygerberg's, but cancelled
    { id: 'order-cancelled', orderNumber: 'ORD-2026-0043', status: 'CANCELLED', total: 115, hospital: { id: HOSPITAL_ID, name: 'Tygerberg Hospital' } },
    {
      id: 'order-groote-schuur',
      orderNumber: 'ORD-2026-0050',
      status: 'CONFIRMED',
      total: 460,
      hospital: { id: '6c8e0f2b-4d5a-4b7c-9e9f-1a3c5e7f9b16', name: 'Groote Schuur Hospital' },
    },
  ],
  products: [
    { id: PANADO_ID, name: 'Panado 500mg', sku: 'PAN-500', nappiCode: '704522001', unit: 'box', landedCost: 25 },
    { id: BETADINE_ID, name: 'Betadine 100ml', sku: 'BET-100', nappiCode: null, unit: 'bottle', landedCost: 12.5 },
    // No landed cost yet, so its price starts at 0
    { id: GAUZE_ID, name: 'Gauze Swabs', sku: 'GAU-010', nappiCode: null, unit: 'pack', landedCost: null },
  ],
}

// Stand-ins for the invoice number look-up and the mutations' mutateAsync, set in beforeEach
const mockGetInvoiceByNumber = jest.fn()
const mockCreateInvoice = jest.fn()
const mockCreateInvoiceItem = jest.fn()
const mockUpdateInvoice = jest.fn()
const mockDeleteDraftInvoice = jest.fn()

jest.mock('@dataconnect/generated/react', () => ({
  useGetInvoiceFormData: () => ({ data: mockFormData, isPending: false }),
  useCreateInvoice: () => ({ mutateAsync: (...args) => mockCreateInvoice(...args) }),
  useCreateInvoiceItem: () => ({ mutateAsync: (...args) => mockCreateInvoiceItem(...args) }),
  useUpdateInvoice: () => ({ mutateAsync: (...args) => mockUpdateInvoice(...args) }),
  useDeleteDraftInvoice: () => ({ mutateAsync: (...args) => mockDeleteDraftInvoice(...args) }),
}))

jest.mock('@dataconnect/generated', () => ({
  getInvoiceByNumber: (...args) => mockGetInvoiceByNumber(...args),
}))

const FRIENDLY_ERROR = 'Could not create the invoice. Please try again.'
const PARTLY_SAVED = 'The invoice may have been partially created. Please check the invoices list before trying again.'

function textOf(element) {
  return [element.props.children].flat().join('')
}

// The names of the choices in an inline list, such as the hospitals or orders
function radioNames(name) {
  return screen.queryAllByRole('radio', { name }).map((radio) => textOf(within(radio).getByText(/\w/)))
}

async function setField(user, label, value, index = 0) {
  const input = screen.getAllByLabelText(label)[index]
  await user.clear(input)
  if (value) await user.paste(input, value)
}

// Opens a line's product pop-up and picks the option with this name
// Another line's Product button can show the same name, so the option is the match without a label of its own
async function chooseProduct(user, lineIndex, name) {
  await user.press(screen.getAllByRole('button', { name: 'Product' })[lineIndex])
  await user.press(screen.getAllByRole('button', { name }).find((button) => !button.props.accessibilityLabel))
}

function lineSubtotals() {
  return screen.queryAllByText(/^Line Subtotal: /).map(textOf)
}

// The amount beside a label in the totals
function summaryValue(label) {
  const lines = screen.queryAllByText(/./).map(textOf)
  return lines[lines.indexOf(label) + 1]
}

function addLine(user) {
  return user.press(screen.getByText('Add Line Item'))
}

function save(user) {
  return user.press(screen.getByText('Save Invoice'))
}

// A complete invoice: Tygerberg, due at the end of October, 4 Panado at its landed cost of R25 and 2 Betadine billed at R20
async function fillInvoice(user, { except } = {}) {
  // The number starts filled in with a random one
  await setField(user, 'Invoice Number', except === 'invoice number' ? '   ' : INVOICE_NUMBER)
  if (except !== 'due date') await setField(user, 'Due Date', '2026-10-31')
  if (except !== 'hospital') await user.press(screen.getByRole('radio', { name: 'Tygerberg Hospital' }))
  await chooseProduct(user, 0, 'Panado 500mg (PAN-500)')
  await setField(user, 'Quantity', '4')
  await addLine(user)
  if (except !== 'product') await chooseProduct(user, 1, 'Betadine 100ml (BET-100)')
  await setField(user, 'Quantity', '2', 1)
  await setField(user, 'Unit Price', '20', 1)
}

let navigation

beforeEach(() => {
  mockGetInvoiceByNumber.mockReset().mockResolvedValue({ data: { invoices: [] } })
  mockCreateInvoice.mockReset().mockResolvedValue({ invoice_insert: { id: INVOICE_ID } })
  mockCreateInvoiceItem.mockReset().mockResolvedValue({ invoiceItem_insert: { invoiceId: INVOICE_ID } })
  mockUpdateInvoice.mockReset().mockResolvedValue({ invoice_update: { id: INVOICE_ID } })
  mockDeleteDraftInvoice.mockReset().mockResolvedValue({ invoice_deleteMany: 1 })
  // Each press waits a short real time by default, so the clock is faked and moved on by userEvent instead (advanceTimers below)
  jest.useFakeTimers()
  jest.spyOn(Alert, 'alert').mockImplementation(() => {})
  navigation = createNavigation()
  renderWithProviders(<CreateInvoiceScreen navigation={navigation} />)
})

afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
})

describe('CreateInvoiceScreen', () => {
  it('opens with a suggested invoice number, the hospitals from the invoice form data, and Pending chosen', () => {
    expect(screen.getByLabelText('Invoice Number').props.value).toMatch(/^INV-\d{4}-\d{4}$/)
    expect(radioNames(/Hospital$/)).toEqual(['Groote Schuur Hospital', 'Tygerberg Hospital'])
    // A new invoice can only start as a draft or waiting for payment, and later statuses are set with Edit
    expect(radioNames(/^(Draft|Pending)$/)).toEqual(['Draft', 'Pending'])
    screen.getByRole('radio', { name: 'Pending', checked: true })
  })

  it("only offers the chosen hospital's orders that are not cancelled, and locks the hospital while an order is linked", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    // No hospital yet, so there are no orders to choose from
    expect(radioNames(/^ORD-/)).toEqual([])

    // Tygerberg's cancelled order and Groote Schuur's order are left out
    await user.press(screen.getByRole('radio', { name: 'Tygerberg Hospital' }))
    expect(radioNames(/^(None|ORD-)/)).toEqual(['None', 'ORD-2026-0042 (R230.00)'])

    // Linking an order locks the hospital, so the invoice can't end up with another hospital's order
    await user.press(screen.getByRole('radio', { name: /^ORD-2026-0042/ }))
    screen.getByRole('radio', { name: 'Groote Schuur Hospital', disabled: true })
    await user.press(screen.getByRole('radio', { name: 'Groote Schuur Hospital' }))
    screen.getByRole('radio', { name: 'Tygerberg Hospital', checked: true })

    // Unlinking the order unlocks the hospital, and another hospital shows only its own orders
    await user.press(screen.getByRole('radio', { name: 'None' }))
    await user.press(screen.getByRole('radio', { name: 'Groote Schuur Hospital' }))
    expect(radioNames(/^(None|ORD-)/)).toEqual(['None', 'ORD-2026-0050 (R460.00)'])
  })

  it("starts each line at its product's landed cost, and works out the line subtotals and invoice totals", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await chooseProduct(user, 0, 'Panado 500mg (PAN-500)')
    await addLine(user)
    await chooseProduct(user, 1, 'Betadine 100ml (BET-100)')
    await addLine(user)
    await chooseProduct(user, 2, 'Gauze Swabs (GAU-010)')
    // Gauze has no landed cost, so its price starts at 0
    expect(screen.getAllByLabelText('Unit Price').map((input) => input.props.value)).toEqual(['25', '12.5', '0'])

    await setField(user, 'Quantity', '4')
    await setField(user, 'Quantity', '2', 1)
    await setField(user, 'Unit Price', '20', 1)

    // 4 × R25, 2 × R20 and 1 × R0
    expect(lineSubtotals()).toEqual(['Line Subtotal: R 100.00', 'Line Subtotal: R 40.00', 'Line Subtotal: R 0.00'])
    // R140 plus 15% VAT
    expect(summaryValue('Subtotal')).toBe('R 140.00')
    expect(summaryValue('VAT (15%)')).toBe('R 21.00')
    expect(summaryValue('Grand Total')).toBe('R 161.00')
  })

  it('checks the number, saves the invoice as a draft with each of its lines, then makes it Pending and goes back', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillInvoice(user)
    await user.press(screen.getByRole('radio', { name: /^ORD-2026-0042/ }))
    await save(user)

    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledTimes(1))
    // The number is checked first, so a taken number is never saved
    expect(mockGetInvoiceByNumber).toHaveBeenCalledWith({ invoiceNumber: INVOICE_NUMBER })
    // Saved as a draft first so it can be undone if a line fails, and the server records who created it
    expect(mockCreateInvoice).toHaveBeenCalledTimes(1)
    expect(mockCreateInvoice).toHaveBeenCalledWith({
      invoiceNumber: INVOICE_NUMBER,
      hospitalId: HOSPITAL_ID,
      orderId: ORDER_ID,
      status: 'DRAFT',
      dueDate: '2026-10-31',
      subtotal: 140,
      tax: 21,
      total: 161,
    })
    expect(mockCreateInvoiceItem.mock.calls).toEqual([
      [{ invoiceId: INVOICE_ID, productId: PANADO_ID, quantity: 4, unitPrice: 25 }],
      [{ invoiceId: INVOICE_ID, productId: BETADINE_ID, quantity: 2, unitPrice: 20 }],
    ])
    // Only once every line is saved does the invoice get the chosen status
    expect(mockUpdateInvoice).toHaveBeenCalledTimes(1)
    expect(mockUpdateInvoice).toHaveBeenCalledWith({ id: INVOICE_ID, status: 'PENDING' })
    expect(mockUpdateInvoice.mock.invocationCallOrder[0]).toBeGreaterThan(mockCreateInvoiceItem.mock.invocationCallOrder[1])
    expect(mockDeleteDraftInvoice).not.toHaveBeenCalled()
    expect(Alert.alert).toHaveBeenCalledWith('Success', 'Invoice created successfully.')
  })

  it('leaves an invoice created as a Draft without a status update, and with no order when none is linked', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillInvoice(user)
    await user.press(screen.getByRole('radio', { name: 'Draft' }))
    await save(user)

    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledTimes(1))
    expect(mockCreateInvoice.mock.calls[0][0]).toMatchObject({ status: 'DRAFT', orderId: undefined })
    expect(mockUpdateInvoice).not.toHaveBeenCalled()
  })

  it.each([
    // Spaces alone count as no number
    ['an invoice number', 'Please enter an invoice number.'],
    ['a due date', 'Please enter a due date.'],
    ['a hospital', 'Please select a hospital from the list.'],
    ['a product', 'Please select a product for each line item.'],
  ])('does not save without %s', async (missing, message) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillInvoice(user, { except: missing.replace(/^an? /, '') })
    await save(user)

    expect(Alert.alert).toHaveBeenCalledWith('Missing Information', message)
    // Stopped before the number is even looked up
    expect(mockGetInvoiceByNumber).not.toHaveBeenCalled()
    expect(mockCreateInvoice).not.toHaveBeenCalled()
  })

  it.each(['31/10/2026', '2026-02-30'])('does not save a due date of %p', async (dueDate) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillInvoice(user)
    await setField(user, 'Due Date', dueDate)
    await save(user)

    expect(Alert.alert).toHaveBeenCalledWith('Invalid Information', 'Due Date must be a real date written as YYYY-MM-DD.')
    expect(mockCreateInvoice).not.toHaveBeenCalled()
  })

  it.each(['', '0', '-1', '2.5', 'abc'])('does not save a quantity of %p or count it in the totals', async (quantity) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillInvoice(user)
    await setField(user, 'Quantity', quantity, 1)

    // Counted as nothing rather than corrected, so only Panado's 4 × R25 is in the totals
    expect(lineSubtotals()).toEqual(['Line Subtotal: R 100.00', 'Line Subtotal: R 0.00'])
    expect(summaryValue('Subtotal')).toBe('R 100.00')

    await save(user)

    expect(Alert.alert).toHaveBeenCalledWith('Invalid Information', 'Quantity on line 2 must be a whole number greater than 0.')
    expect(mockCreateInvoice).not.toHaveBeenCalled()
  })

  it.each(['', '-1', '12.345', 'abc'])('does not save a unit price of %p', async (unitPrice) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillInvoice(user)
    await setField(user, 'Unit Price', unitPrice, 1)
    await save(user)

    expect(Alert.alert).toHaveBeenCalledWith(
      'Invalid Information',
      'Unit Price on line 2 must be a number of 0 or more, with at most 2 decimals.',
    )
    expect(mockCreateInvoice).not.toHaveBeenCalled()
  })

  it('saves a unit price of 0 as a deliberate price rather than putting the landed cost back', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillInvoice(user)
    await setField(user, 'Unit Price', '0')
    await save(user)

    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledTimes(1))
    // Only Betadine's 2 × R20 is billed
    expect(mockCreateInvoice).toHaveBeenCalledWith(expect.objectContaining({ subtotal: 40, tax: 6, total: 46 }))
    expect(mockCreateInvoiceItem.mock.calls[0]).toEqual([{ invoiceId: INVOICE_ID, productId: PANADO_ID, quantity: 4, unitPrice: 0 }])
  })

  it('does not save the same product on two lines, and says why', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    // Panado on both lines, at different prices, which an invoice can't hold
    await fillInvoice(user)
    await chooseProduct(user, 1, 'Panado 500mg (PAN-500)')
    await save(user)

    expect(Alert.alert).toHaveBeenCalledWith('Duplicate Product', "You can't select the same product twice.")
    expect(mockGetInvoiceByNumber).not.toHaveBeenCalled()
  })

  it('does not save an invoice number that already exists, and says so', async () => {
    mockGetInvoiceByNumber.mockResolvedValue({ data: { invoices: [{ id: 'other-invoice', invoiceNumber: INVOICE_NUMBER }] } })
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillInvoice(user)
    await save(user)

    await waitFor(() =>
      expect(Alert.alert).toHaveBeenCalledWith(
        'Duplicate Invoice',
        `Invoice number ${INVOICE_NUMBER} already exists. Please use a unique invoice number.`,
      ),
    )
    // Stopped before anything is created, so there is nothing to undo
    expect(mockCreateInvoice).not.toHaveBeenCalled()
    expect(navigation.goBack).not.toHaveBeenCalled()
  })

  it('shows a friendly message, keeps the form and undoes nothing when the invoice cannot be created', async () => {
    const saveError = new Error('permission denied for table invoice')
    // Only the first attempt fails, so trying again succeeds
    mockCreateInvoice.mockRejectedValueOnce(saveError)
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillInvoice(user)
    await save(user)

    // The user gets a plain message and the database's own text only goes to the console
    await waitFor(() => expect(Alert.alert).toHaveBeenCalledWith('Error', FRIENDLY_ERROR))
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), saveError)
    expect(JSON.stringify(Alert.alert.mock.calls)).not.toContain('permission denied')
    // No invoice was created, so no lines were saved and there is nothing to delete
    expect(mockCreateInvoiceItem).not.toHaveBeenCalled()
    expect(mockDeleteDraftInvoice).not.toHaveBeenCalled()
    expect(navigation.goBack).not.toHaveBeenCalled()

    // The form kept what was entered, so trying again saves the whole invoice
    await save(user)
    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledTimes(1))
    expect(mockCreateInvoice).toHaveBeenCalledTimes(2)
  })

  it('deletes the new draft invoice when one of its lines cannot be saved', async () => {
    const lineError = new Error('insert or update on table "invoice_item" violates foreign key constraint')
    // The first line saves but the second fails, which would leave an invoice with only part of its lines
    mockCreateInvoiceItem.mockResolvedValueOnce({ invoiceItem_insert: { invoiceId: INVOICE_ID } }).mockRejectedValueOnce(lineError)
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillInvoice(user)
    await save(user)

    // The draft and the line already saved are deleted, so it is as if nothing was saved
    await waitFor(() => expect(Alert.alert).toHaveBeenCalledWith('Error', FRIENDLY_ERROR))
    expect(mockDeleteDraftInvoice).toHaveBeenCalledTimes(1)
    expect(mockDeleteDraftInvoice).toHaveBeenCalledWith({ id: INVOICE_ID })
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), lineError)
    expect(JSON.stringify(Alert.alert.mock.calls)).not.toContain('foreign key')
    // The status is never set and nothing is reported as saved
    expect(mockUpdateInvoice).not.toHaveBeenCalled()
    expect(Alert.alert).not.toHaveBeenCalledWith('Success', expect.anything())
    expect(navigation.goBack).not.toHaveBeenCalled()
  })

  it('says the invoice may be partly saved when a line fails and the draft cannot be deleted either', async () => {
    const lineError = new Error('insert or update on table "invoice_item" violates foreign key constraint')
    const cleanupError = new Error('Only your own draft invoices can be deleted.')
    mockCreateInvoiceItem.mockResolvedValueOnce({ invoiceItem_insert: { invoiceId: INVOICE_ID } }).mockRejectedValueOnce(lineError)
    mockDeleteDraftInvoice.mockRejectedValueOnce(cleanupError)
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillInvoice(user)
    await save(user)

    // The user is told to check the list, and neither database message is shown
    await waitFor(() => expect(Alert.alert).toHaveBeenCalledWith('Error', PARTLY_SAVED))
    expect(Alert.alert).not.toHaveBeenCalledWith('Error', FRIENDLY_ERROR)
    expect(JSON.stringify(Alert.alert.mock.calls)).not.toMatch(/foreign key|Only your own draft/)
    // Both the failed line and the failed undo are logged
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), lineError)
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), cleanupError)
    expect(navigation.goBack).not.toHaveBeenCalled()
  })

  it('keeps the complete invoice as a draft, says so and goes back when it cannot be made Pending', async () => {
    const statusError = new Error('Failed to fetch')
    mockUpdateInvoice.mockRejectedValueOnce(statusError)
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillInvoice(user)
    await save(user)

    // Every line is saved, so the invoice is kept rather than deleted, and the user is sent back so it isn't created twice
    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledTimes(1))
    expect(Alert.alert).toHaveBeenCalledWith(
      'Saved as Draft',
      `Invoice ${INVOICE_NUMBER} was saved as a Draft, but its status could not be set to Pending. Please change it with Edit.`,
    )
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), statusError)
    expect(mockDeleteDraftInvoice).not.toHaveBeenCalled()
    expect(Alert.alert).not.toHaveBeenCalledWith('Success', expect.anything())
  })
})
// Callstack. n.d. API Overview. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api [Accessed 2 October 2026].