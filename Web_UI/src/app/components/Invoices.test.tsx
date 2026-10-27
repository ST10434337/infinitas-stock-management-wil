import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react' // (Testing Library. 2025)
import userEvent, { type UserEvent } from '@testing-library/user-event' // (Testing Library. 2023)
import { renderWithProviders } from '../../../test/utils'
import Invoices from './Invoices'
import { useLocation } from 'react-router'

const HOSPITAL_ID = '1a3c5e7f-9b0d-4f2a-8c4e-6a8c0e2f4b21'
const OTHER_HOSPITAL_ID = '2b4d6f8a-0c1e-4a3b-9d5f-7b9d1f3a5c22'
const ORDER_ID = '3c5e7a9b-1d2f-4b4c-8e6a-8c0e2a4b6d23'
const CANCELLED_ORDER_ID = '8b0d2f4a-6c7e-4a9b-9d1f-3b5d7f9a1c28'
const OTHER_HOSPITAL_ORDER_ID = '9c1e3a5b-7d8f-4b0c-8e2a-4c6e8a0b2d29'
const PANADO_ID = '4d6f8b0c-2e3a-4c5d-9f7b-9d1f3b5c7e24'
const BETADINE_ID = '5e7a9c1d-3f4b-4d6e-8a8c-0e2a4c6d8f25'
const GAUZE_ID = '0d2f4b6c-8e9a-4c1d-9f3b-5d7f9b1c3e30'
const INVOICE_ID = '6f8b0d2e-4a5c-4e7f-9b9d-1f3b5d7e9a26'
const INVOICE_NUMBER = 'INV-2026-0042'

// The invoice form's data: hospitals, their orders, and the products that can be invoiced with their landed cost
const INVOICE_FORM_DATA = {
  hospitals: [
    { id: OTHER_HOSPITAL_ID, name: 'Groote Schuur Hospital', customerCode: 'GSH-001' },
    { id: HOSPITAL_ID, name: 'Tygerberg Hospital', customerCode: 'TYG-001' },
  ],
  orders: [
    { id: ORDER_ID, orderNumber: 'ORD-2026-0042', status: 'CONFIRMED', total: 161, hospital: { id: HOSPITAL_ID, name: 'Tygerberg Hospital' } },
    // Cancelled, so it can't be invoiced
    { id: CANCELLED_ORDER_ID, orderNumber: 'ORD-2026-0043', status: 'CANCELLED', total: 50, hospital: { id: HOSPITAL_ID, name: 'Tygerberg Hospital' } },
    // Belongs to the other hospital
    { id: OTHER_HOSPITAL_ORDER_ID, orderNumber: 'ORD-2026-0050', status: 'PENDING', total: 80, hospital: { id: OTHER_HOSPITAL_ID, name: 'Groote Schuur Hospital' } },
  ],
  products: [
    { id: PANADO_ID, name: 'Panado 500mg', sku: 'PAN-500', nappiCode: '704522001', unit: 'box', landedCost: 25 },
    { id: BETADINE_ID, name: 'Betadine 100ml', sku: 'BET-100', nappiCode: null, unit: 'bottle', landedCost: 12.5 },
    // No landed cost yet, so its price starts at R0
    { id: GAUZE_ID, name: 'Gauze Swabs', sku: 'GAU-010', nappiCode: null, unit: 'pack', landedCost: null },
  ],
}

// One invoice already in the list, so the table has an Edit button to open
const EXISTING_INVOICE = {
  id: '7a9c1e3f-5b6d-4f8a-8c0e-2a4c6e8f0b27',
  invoiceNumber: 'INV-2026-0001',
  status: 'PENDING',
  subtotal: 100,
  tax: 15,
  total: 115,
  createdAt: '2026-09-01T08:00:00Z',
  dueDate: '2026-12-31',
  hospital: { id: OTHER_HOSPITAL_ID, name: 'Groote Schuur Hospital' },
  order: null,
  createdBy: { id: 'user-1', firstName: 'Thandi', lastName: 'Nkosi' },
  items: [],
}

// Four invoices across both hospitals and several statuses, all due far ahead so none can become overdue
const LISTED_INVOICES = [
  { ...EXISTING_INVOICE, dueDate: '2099-12-31' },
  {
    ...EXISTING_INVOICE,
    id: '1e3a5c7d-9f0b-4d2e-8a4c-6e8a0c2d4f31',
    invoiceNumber: 'INV-2026-0002',
    status: 'PAID',
    dueDate: '2099-12-31',
    hospital: { id: HOSPITAL_ID, name: 'Tygerberg Hospital' },
    order: { id: ORDER_ID, orderNumber: 'ORD-2026-0042' },
  },
  {
    ...EXISTING_INVOICE,
    id: '2f4b6d8e-0a1c-4e3f-9b5d-7f9b1d3e5a32',
    invoiceNumber: 'INV-2026-0003',
    status: 'DRAFT',
    dueDate: '2099-12-31',
    hospital: { id: HOSPITAL_ID, name: 'Tygerberg Hospital' },
  },
  {
    ...EXISTING_INVOICE,
    id: '3a5c7e9f-1b2d-4f4a-8c6e-8a0c2e4f6b33',
    invoiceNumber: 'INV-2026-0004',
    status: 'CANCELLED',
    dueDate: '2099-12-31',
  },
]

// The invoices the mocked list returns, which each test can change
const list = vi.hoisted(() => ({ invoices: [] as unknown[] }))

// Stand-ins for the invoice list's refetch, the invoice number lookup and the mutations' mutateAsync
const mocks = vi.hoisted(() => ({
  refetchInvoices: vi.fn(),
  listInvoices: vi.fn(),
  getInvoiceByNumber: vi.fn(),
  createInvoice: vi.fn(),
  createInvoiceItem: vi.fn(),
  updateInvoice: vi.fn(),
  deleteDraftInvoice: vi.fn(),
  downloadInvoicePdf: vi.fn(),
}))

vi.mock('../../invoices/downloadInvoicePdf', () => ({ downloadInvoicePdf: mocks.downloadInvoicePdf }))

// Whether the create form's lists were requested, which depends on the role
const formData = vi.hoisted(() => ({ enabled: undefined as boolean | undefined }))

vi.mock('@dataconnect/generated/react', () => ({
  useListInvoices: () => ({ data: { invoices: list.invoices }, isLoading: false, error: null, refetch: mocks.refetchInvoices }),
  useGetInvoiceFormData: (options?: { enabled?: boolean }) => {
    formData.enabled = options?.enabled
    return { data: INVOICE_FORM_DATA }
  },
  useCreateInvoice: () => ({ mutateAsync: mocks.createInvoice }),
  useCreateInvoiceItem: () => ({ mutateAsync: mocks.createInvoiceItem }),
  useUpdateInvoice: () => ({ mutateAsync: mocks.updateInvoice }),
  useDeleteDraftInvoice: () => ({ mutateAsync: mocks.deleteDraftInvoice }),
}))

// The number lookup and the fresh list load are called directly rather than through hooks, so only they are replaced
vi.mock('@dataconnect/generated', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@dataconnect/generated')>()),
  getInvoiceByNumber: mocks.getInvoiceByNumber,
  listInvoices: mocks.listInvoices,
}))

// The header button and the form's submit button are both called Create Invoice, so take the one that submits
function submitButton() {
  const button = screen.getAllByRole('button', { name: 'Create Invoice' }).find((b) => b.getAttribute('type') === 'submit')
  if (!button) throw new Error('The create form is not open')
  return button
}

// The form's labels aren't linked to their inputs, so find the visible label inside the form and take the field beside it (Testing Library. 2023)
function field(label: string) {
  const form = submitButton().closest('form')!
  const input = within(form).getByText(label).parentElement?.querySelector('input, select')
  if (!input) throw new Error(`No field found next to the label "${label}"`)
  return input as HTMLInputElement | HTMLSelectElement
}

// Every invoice line has its own Product, Qty and Unit Price fields, so pick the line by position
function lineField(label: 'Product' | 'Qty' | 'Unit Price (R)', lineIndex: number) {
  const form = submitButton().closest('form')!
  const input = within(form).getAllByText(label)[lineIndex]?.parentElement?.querySelector('input, select')
  if (!input) throw new Error(`No "${label}" field on line ${lineIndex + 1}`)
  return input as HTMLInputElement | HTMLSelectElement
}

// The text of every choice in a dropdown, in order
function optionNames(select: HTMLInputElement | HTMLSelectElement) {
  return Array.from((select as HTMLSelectElement).options).map((option) => option.textContent)
}

// Number boxes snap back to a default when cleared, so type over the current value instead of clearing it (Testing Library. 2023)
async function typeOver(user: UserEvent, input: HTMLInputElement | HTMLSelectElement, value: string) {
  await user.type(input, value, { initialSelectionStart: 0, initialSelectionEnd: input.value.length })
}

// Opens the create form and fills in the invoice number, due date and hospital, optionally leaving one of them empty (Testing Library. 2025)
async function openFormWithDetails(user: UserEvent, { except }: { except?: 'Invoice Number' | 'Due Date' | 'Hospital' } = {}) {
  await user.click(screen.getByRole('button', { name: 'Create Invoice' }))
  // The number starts filled in with a random one
  await user.clear(field('Invoice Number *'))
  if (except !== 'Invoice Number') await user.type(field('Invoice Number *'), INVOICE_NUMBER)
  if (except !== 'Due Date') await user.type(field('Due Date *'), '2026-10-31')
  if (except !== 'Hospital') await user.selectOptions(field('Hospital *'), 'Tygerberg Hospital (TYG-001)')
}

beforeEach(() => {
  // Most tests only need one invoice in the list, for its Edit button
  list.invoices = [EXISTING_INVOICE]
  mocks.refetchInvoices.mockReset().mockResolvedValue({ data: { invoices: [] } })
  mocks.listInvoices.mockReset().mockResolvedValue({ data: { invoices: [EXISTING_INVOICE] } })
  // By default no invoice has the number yet
  mocks.getInvoiceByNumber.mockReset().mockResolvedValue({ data: { invoices: [] } })
  mocks.createInvoice.mockReset().mockResolvedValue({ invoice_insert: { id: INVOICE_ID } })
  mocks.createInvoiceItem.mockReset().mockResolvedValue({ invoiceItem_insert: { invoiceId: INVOICE_ID } })
  mocks.updateInvoice.mockReset().mockResolvedValue({ invoice_update: { id: INVOICE_ID } })
  mocks.deleteDraftInvoice.mockReset().mockResolvedValue({ invoiceItem_deleteMany: 1, invoice_deleteMany: 1 })
  mocks.downloadInvoicePdf.mockReset().mockResolvedValue(undefined)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Create Invoice', () => {
  it('saves the invoice as a draft with each of its lines, then gives it the chosen status, closes the form and refreshes the list', async () => {
    // delay: null skips the pause between keystrokes, which makes typing slow 
    // (Testing Library. 2023; Testing Library. 2024)
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    // Pending is the status chosen by default, and the invoice is linked to one of the hospital's orders
    await openFormWithDetails(user)
    await user.selectOptions(field('Order Reference (Optional)'), 'ORD-2026-0042 - Tygerberg Hospital')

    // Choosing a product fills its price in with the landed cost
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    expect(lineField('Unit Price (R)', 0).value).toBe('25')
    await typeOver(user, lineField('Qty', 0), '4')

    // A second line billed above its landed cost of R12.50
    await user.click(screen.getByRole('button', { name: 'Add Line Item' }))
    await user.selectOptions(lineField('Product', 1), 'Betadine 100ml (BET-100)')
    await typeOver(user, lineField('Unit Price (R)', 1), '20')
    await typeOver(user, lineField('Qty', 1), '2')

    // 4 × R25 + 2 × R20 = R140, plus 15% VAT
    expect(screen.getByText('Authoritative Total:').nextElementSibling?.textContent).toBe('R 161,00')

    await user.click(submitButton())

    // The form closes once the invoice is fully saved (Testing Library. 2023). 
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Create New Invoice' })).toBeNull())

    // The number is checked first, so a taken number is never saved
    expect(mocks.getInvoiceByNumber).toHaveBeenCalledExactlyOnceWith({ invoiceNumber: INVOICE_NUMBER })

    // Saved as a draft first so it can be undone if a line fails, and the server records who created it
    expect(mocks.createInvoice).toHaveBeenCalledExactlyOnceWith({
      invoiceNumber: INVOICE_NUMBER,
      hospitalId: HOSPITAL_ID,
      orderId: ORDER_ID,
      status: 'DRAFT',
      dueDate: '2026-10-31',
      subtotal: 140,
      tax: 21,
      total: 161,
    })

    // Each line is saved against the new invoice at the price shown in its box
    expect(mocks.createInvoiceItem.mock.calls).toEqual([
      [{ invoiceId: INVOICE_ID, productId: PANADO_ID, quantity: 4, unitPrice: 25 }],
      [{ invoiceId: INVOICE_ID, productId: BETADINE_ID, quantity: 2, unitPrice: 20 }],
    ])

    // Only once every line is saved does the invoice get the chosen status
    expect(mocks.updateInvoice).toHaveBeenCalledExactlyOnceWith({ id: INVOICE_ID, status: 'PENDING' })
    expect(mocks.deleteDraftInvoice).not.toHaveBeenCalled()

    // The list is reloaded so the new invoice shows up
    expect(mocks.refetchInvoices).toHaveBeenCalledOnce()
  })

  it('does not save an invoice number that already exists, and says so', async () => {
    // Another invoice already has this number
    mocks.getInvoiceByNumber.mockResolvedValue({ data: { invoices: [{ id: INVOICE_ID, invoiceNumber: INVOICE_NUMBER }] } })
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    await openFormWithDetails(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(submitButton())

    // Stopped before anything is created, so there is nothing to undo
    await screen.findByText(`Invoice number ${INVOICE_NUMBER} already exists. Please use a unique invoice number.`)
    expect(mocks.createInvoice).not.toHaveBeenCalled()
    expect(mocks.deleteDraftInvoice).not.toHaveBeenCalled()
  })

  it.each(['Invoice Number', 'Due Date', 'Hospital'] as const)('does not save without the %s', async (missing) => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    // Everything else is filled in, so only the missing detail can stop the save
    await openFormWithDetails(user, { except: missing })
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(submitButton())

    // Stopped before the number is even looked up
    expect(mocks.getInvoiceByNumber).not.toHaveBeenCalled()
    expect(mocks.createInvoice).not.toHaveBeenCalled()
    // Still says Create Invoice rather than Creating, so the save never started
    expect(submitButton().textContent).toContain('Create Invoice')
  })

  it('does not save when a line has no product', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    // A second line left empty, so every line is checked and not just the first
    await openFormWithDetails(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(screen.getByRole('button', { name: 'Add Line Item' }))
    await user.click(submitButton())

    expect(mocks.getInvoiceByNumber).not.toHaveBeenCalled()
    expect(mocks.createInvoice).not.toHaveBeenCalled()
    expect(submitButton().textContent).toContain('Create Invoice')
  })

  it('does not save the same product on two lines, and says why', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    // Panado chosen on both lines
    await openFormWithDetails(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(screen.getByRole('button', { name: 'Add Line Item' }))
    await user.selectOptions(lineField('Product', 1), 'Panado 500mg (PAN-500)')
    await user.click(submitButton())

    // Stopped before the invoice is created, so there is nothing to undo
    await screen.findByText("You can't select the same product twice.")
    expect(mocks.getInvoiceByNumber).not.toHaveBeenCalled()
    expect(mocks.createInvoice).not.toHaveBeenCalled()
  })

  it('shows a clean error, keeps the form filled in and undoes nothing when the invoice cannot be created', async () => {
    const saveError = new Error('permission denied for table invoice')
    mocks.createInvoice.mockRejectedValueOnce(saveError)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    await openFormWithDetails(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(submitButton())

    // The user gets a plain message and the database's own text only goes to the console
    await screen.findByText('Could not create the invoice. Please try again.')
    expect(screen.queryByText(/permission denied/)).toBeNull()
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), saveError)

    // The form stays open with what was entered
    expect(field('Invoice Number *').value).toBe(INVOICE_NUMBER)
    expect(field('Hospital *').value).toBe(HOSPITAL_ID)
    expect(lineField('Product', 0).value).toBe(PANADO_ID)

    // No invoice was created, so no lines are saved and there is nothing to delete
    expect(mocks.createInvoiceItem).not.toHaveBeenCalled()
    expect(mocks.deleteDraftInvoice).not.toHaveBeenCalled()
  })

  it('deletes the new draft invoice when one of its lines cannot be saved, then lets you try again with the same number', async () => {
    const lineError = new Error('insert or update on table "invoice_item" violates foreign key constraint')
    // The first line saves but the second fails, which would leave an invoice with only part of its lines
    mocks.createInvoiceItem.mockResolvedValueOnce({ invoiceItem_insert: { invoiceId: INVOICE_ID } }).mockRejectedValueOnce(lineError)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    await openFormWithDetails(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(screen.getByRole('button', { name: 'Add Line Item' }))
    await user.selectOptions(lineField('Product', 1), 'Betadine 100ml (BET-100)')
    await user.click(submitButton())

    // The draft and the line already saved are deleted, so it is as if nothing was saved
    await screen.findByText('Could not create the invoice. Please try again.')
    expect(mocks.deleteDraftInvoice).toHaveBeenCalledExactlyOnceWith({ id: INVOICE_ID })
    expect(screen.queryByText(/foreign key/)).toBeNull()
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), lineError)
    // The half-saved draft never gets the chosen status
    expect(mocks.updateInvoice).not.toHaveBeenCalled()

    // The form kept what was entered, and with the draft gone its number is free, so trying again saves the whole invoice
    await user.click(submitButton())
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Create New Invoice' })).toBeNull())
    expect(mocks.createInvoice).toHaveBeenCalledTimes(2)
    expect(mocks.createInvoice.mock.calls[1][0].invoiceNumber).toBe(INVOICE_NUMBER)
    expect(mocks.createInvoiceItem).toHaveBeenCalledTimes(4)
    expect(mocks.updateInvoice).toHaveBeenCalledOnce()
    expect(mocks.deleteDraftInvoice).toHaveBeenCalledOnce()
  })

  it('says the invoice may be partly saved when a line fails and the draft cannot be deleted either', async () => {
    const lineError = new Error('insert or update on table "invoice_item" violates foreign key constraint')
    const cleanupError = new Error('Only your own draft invoices can be deleted.')
    // The second line fails, and so does deleting the draft that was left behind
    mocks.createInvoiceItem.mockResolvedValueOnce({ invoiceItem_insert: { invoiceId: INVOICE_ID } }).mockRejectedValueOnce(lineError)
    mocks.deleteDraftInvoice.mockRejectedValueOnce(cleanupError)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    await openFormWithDetails(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(screen.getByRole('button', { name: 'Add Line Item' }))
    await user.selectOptions(lineField('Product', 1), 'Betadine 100ml (BET-100)')
    await user.click(submitButton())

    // The user is told to check the list, and neither database message is shown
    await screen.findByText('The invoice may have been partially created. Please check the invoices list before trying again.')
    expect(screen.queryByText(/foreign key|Only your own draft/)).toBeNull()

    // Both the failed line and the failed undo are logged
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), lineError)
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), cleanupError)

    // The list is reloaded so the partly saved invoice can be found there, and the form stays open to show the message
    expect(mocks.refetchInvoices).toHaveBeenCalledOnce()
    screen.getByRole('heading', { name: 'Create New Invoice' })
  })

  it('keeps the complete invoice as a draft and says so when its chosen status cannot be set', async () => {
    const statusError = new Error('deadlock detected')
    // Every line saves, but giving the invoice its Pending status fails
    mocks.updateInvoice.mockRejectedValueOnce(statusError)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    await openFormWithDetails(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(submitButton())

    // The user is told the invoice exists as a draft and how to fix its status, without the database's text
    await screen.findByText(
      `Invoice ${INVOICE_NUMBER} was saved as a Draft, but its status could not be set to Pending. Please change it with Edit.`,
    )
    expect(screen.queryByText(/deadlock/)).toBeNull()
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), statusError)

    // Every line was saved, so the complete invoice is kept rather than deleted
    expect(mocks.createInvoiceItem).toHaveBeenCalledOnce()
    expect(mocks.deleteDraftInvoice).not.toHaveBeenCalled()

    // The list is reloaded so the draft can be found and edited, and the form stays open to show the message
    expect(mocks.refetchInvoices).toHaveBeenCalledOnce()
    screen.getByRole('heading', { name: 'Create New Invoice' })
  })

  it('keeps the saved invoice and closes the form when loading the fresh list afterwards fails', async () => {
    const reloadError = new Error('Failed to fetch')
    // The invoice saves in full, but loading the fresh list afterwards fails
    mocks.listInvoices.mockRejectedValueOnce(reloadError)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    await openFormWithDetails(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(submitButton())

    // The invoice was fully saved, so the form closes as normal
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Create New Invoice' })).toBeNull())
    expect(mocks.updateInvoice).toHaveBeenCalledOnce()

    // The fresh list is asked for from the server, and when that fails it is only logged and never undoes the invoice
    expect(mocks.listInvoices).toHaveBeenCalledExactlyOnceWith({ fetchPolicy: 'SERVER_ONLY' })
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), reloadError)
    expect(mocks.deleteDraftInvoice).not.toHaveBeenCalled()
  })

  it('does not carry an error from the create form into the edit form, or back', async () => {
    // The first create fails and so does the first edit, so each form is left with an error
    mocks.createInvoice.mockRejectedValueOnce(new Error('Failed to fetch'))
    mocks.updateInvoice.mockRejectedValueOnce(new Error('Failed to fetch'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    // A failed create, then the form is cancelled
    await openFormWithDetails(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(submitButton())
    await screen.findByText('Could not create the invoice. Please try again.')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    // The edit form opens without the create form's error
    await user.click(screen.getByRole('button', { name: 'Edit Invoice' }))
    screen.getByRole('heading', { name: 'Edit Invoice INV-2026-0001' })
    expect(screen.queryByText('Could not create the invoice. Please try again.')).toBeNull()

    // A failed edit, then that form is cancelled
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    await waitFor(() => expect(mocks.updateInvoice).toHaveBeenCalledOnce())
    await waitFor(() => expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Save Changes' }).disabled).toBe(false))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    // The create form opens without the edit form's error
    await user.click(screen.getByRole('button', { name: 'Create Invoice' }))
    screen.getByRole('heading', { name: 'Create New Invoice' })
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('only saves once when Create Invoice is double-clicked, and cannot be closed while saving', async () => {
    // The number check waits until the test lets it finish, so the form can be checked partway through saving
    let finishCheck!: (result: { data: { invoices: [] } }) => void
    mocks.getInvoiceByNumber.mockReturnValueOnce(new Promise((resolve) => { finishCheck = resolve }))
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    await openFormWithDetails(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.dblClick(submitButton())

    // While saving, the form can't be submitted again or closed
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Creating...' }).disabled).toBe(true)
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Cancel' }).disabled).toBe(true)
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Close' }).disabled).toBe(true)

    // Once the save finishes, only one invoice and one line were saved
    finishCheck({ data: { invoices: [] } })
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Create New Invoice' })).toBeNull())
    expect(mocks.getInvoiceByNumber).toHaveBeenCalledOnce()
    expect(mocks.createInvoice).toHaveBeenCalledOnce()
    expect(mocks.createInvoiceItem).toHaveBeenCalledOnce()
  })

  it("only offers the chosen hospital's orders that are not cancelled, and locks the hospital while an order is linked", async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)
    await user.click(screen.getByRole('button', { name: 'Create Invoice' }))

    // No hospital yet, so there are no orders to choose from
    expect(field('Order Reference (Optional)').disabled).toBe(true)

    // Tygerberg's cancelled order and Groote Schuur's order are left out
    await user.selectOptions(field('Hospital *'), 'Tygerberg Hospital (TYG-001)')
    expect(field('Order Reference (Optional)').disabled).toBe(false)
    expect(optionNames(field('Order Reference (Optional)'))).toEqual(['None', 'ORD-2026-0042 - Tygerberg Hospital'])

    // Linking an order locks the hospital, so the invoice can't end up with another hospital's order
    await user.selectOptions(field('Order Reference (Optional)'), 'ORD-2026-0042 - Tygerberg Hospital')
    expect(field('Hospital *').disabled).toBe(true)
    expect(field('Hospital *').value).toBe(HOSPITAL_ID)

    // Unlinking the order unlocks the hospital, and another hospital shows only its own orders
    await user.selectOptions(field('Order Reference (Optional)'), 'None')
    expect(field('Hospital *').disabled).toBe(false)
    await user.selectOptions(field('Hospital *'), 'Groote Schuur Hospital (GSH-001)')
    expect(optionNames(field('Order Reference (Optional)'))).toEqual(['None', 'ORD-2026-0050 - Groote Schuur Hospital'])
  })

  it('puts the landed cost back when a price is 0, stops negative prices and quantities, and bills R0 without a landed cost', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)
    await openFormWithDetails(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')

    // Panado's price is set to 0, then filled back in with its landed cost once the box is left
    await typeOver(user, lineField('Unit Price (R)', 0), '0')
    await user.tab()
    expect(lineField('Unit Price (R)', 0).value).toBe('25')

    // A pasted negative price becomes 0, which is then filled back in with the landed cost
    fireEvent.change(lineField('Unit Price (R)', 0), { target: { value: '-5' } })
    expect(lineField('Unit Price (R)', 0).value).toBe('0')
    await user.click(lineField('Unit Price (R)', 0))
    await user.tab()
    expect(lineField('Unit Price (R)', 0).value).toBe('25')

    // A pasted negative quantity becomes 1, the smallest quantity allowed
    fireEvent.change(lineField('Qty', 0), { target: { value: '-3' } })
    expect(lineField('Qty', 0).value).toBe('1')

    // Gauze has no landed cost, so its price stays at R0 even after leaving the box
    await user.click(screen.getByRole('button', { name: 'Add Line Item' }))
    await user.selectOptions(lineField('Product', 1), 'Gauze Swabs (GAU-010)')
    await user.click(lineField('Unit Price (R)', 1))
    await user.tab()
    expect(lineField('Unit Price (R)', 1).value).toBe('0')

    await user.click(submitButton())
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Create New Invoice' })).toBeNull())

    // Only Panado adds to the totals, and Gauze is billed at R0
    expect(mocks.createInvoice).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ subtotal: 25, tax: 3.75, total: 28.75 }),
    )
    expect(mocks.createInvoiceItem.mock.calls).toEqual([
      [{ invoiceId: INVOICE_ID, productId: PANADO_ID, quantity: 1, unitPrice: 25 }],
      [{ invoiceId: INVOICE_ID, productId: GAUZE_ID, quantity: 1, unitPrice: 0 }],
    ])
  })

  it('only offers Draft and Pending when creating, while editing still offers every status', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    // A new invoice can only start as a draft or waiting for payment
    await user.click(screen.getByRole('button', { name: 'Create Invoice' }))
    expect(optionNames(field('Status'))).toEqual(['DRAFT', 'PENDING'])
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    // An existing invoice can still be marked paid, overdue or cancelled
    await user.click(screen.getByRole('button', { name: 'Edit Invoice' }))
    const editStatus = screen.getByText('Status', { selector: 'label' }).parentElement!.querySelector('select')!
    expect(optionNames(editStatus)).toEqual(['DRAFT', 'PENDING', 'PAID', 'OVERDUE', 'CANCELLED'])
  })

  it.each(['Cancel', 'Close'])('empties the whole form when %s is clicked, so it reopens fresh', async (button) => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    // Every field filled in, with Draft chosen and two lines, so anything left behind would show
    await openFormWithDetails(user)
    await user.selectOptions(field('Order Reference (Optional)'), 'ORD-2026-0042 - Tygerberg Hospital')
    await user.selectOptions(field('Status'), 'DRAFT')
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(screen.getByRole('button', { name: 'Add Line Item' }))
    await user.selectOptions(lineField('Product', 1), 'Betadine 100ml (BET-100)')

    // Closing never saves
    await user.click(screen.getByRole('button', { name: button }))
    expect(screen.queryByRole('heading', { name: 'Create New Invoice' })).toBeNull()
    expect(mocks.getInvoiceByNumber).not.toHaveBeenCalled()
    expect(mocks.createInvoice).not.toHaveBeenCalled()

    // Reopening suggests a new number and starts everything else again
    await user.click(screen.getByRole('button', { name: 'Create Invoice' }))
    expect(field('Invoice Number *').value).toMatch(/^INV-\d{4}-\d{4}$/)
    expect(field('Invoice Number *').value).not.toBe(INVOICE_NUMBER)
    expect(field('Due Date *').value).toBe('')
    expect(field('Hospital *').value).toBe('')
    expect(field('Order Reference (Optional)').value).toBe('')
    expect(field('Status').value).toBe('PENDING')
    expect(within(submitButton().closest('form')!).getAllByText('Product')).toHaveLength(1)
    expect(lineField('Product', 0).value).toBe('')
  })
})

describe('Edit Invoice', () => {
  it('loads a fresh list from the server after an edit is saved, so the new values show', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    // The existing invoice is marked as paid
    await user.click(screen.getByRole('button', { name: 'Edit Invoice' }))
    const editStatus = screen.getByText('Status', { selector: 'label' }).parentElement!.querySelector('select')!
    await user.selectOptions(editStatus, 'PAID')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    // The form closes once the change is saved
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Edit Invoice INV-2026-0001' })).toBeNull())
    expect(mocks.updateInvoice).toHaveBeenCalledExactlyOnceWith({ id: EXISTING_INVOICE.id, status: 'PAID', dueDate: '2026-12-31' })

    // Refetch alone hands back Data Connect's stored copy of the list, so a fresh one is loaded from the server first
    expect(mocks.listInvoices).toHaveBeenCalledExactlyOnceWith({ fetchPolicy: 'SERVER_ONLY' })
    expect(mocks.refetchInvoices).toHaveBeenCalledOnce()
    expect(mocks.listInvoices.mock.invocationCallOrder[0]).toBeLessThan(mocks.refetchInvoices.mock.invocationCallOrder[0])
  })
})

describe('Invoices list', () => {
  it('opens the selected invoice from the existing View action', async () => {
    function Location() { return <p>{useLocation().pathname}</p> }
    const user = userEvent.setup()
    renderWithProviders(<><Invoices /><Location /></>)
    await user.click(screen.getAllByTitle('View Invoice')[0])
    screen.getByText(`/invoices/${EXISTING_INVOICE.id}`)
  })

  it('downloads the selected invoice and reports a PDF error without modifying it', async () => {
    mocks.downloadInvoicePdf.mockRejectedValueOnce(new Error('PDF failed'))
    const user = userEvent.setup()
    renderWithProviders(<Invoices />)
    await user.click(screen.getAllByTitle('Download PDF')[0])
    expect(mocks.downloadInvoicePdf).toHaveBeenCalledExactlyOnceWith(EXISTING_INVOICE.id)
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not download the invoice PDF.')
    expect(mocks.updateInvoice).not.toHaveBeenCalled()
  })
  // The search box above the table
  const searchBox = () => screen.getByPlaceholderText('Search by invoice number or hospital…')

  // The status filter is the only dropdown on the page while no form is open
  const statusFilter = () => screen.getByRole('combobox')

  // The invoice numbers shown in the table, top to bottom
  function listedInvoiceNumbers() {
    return screen
      .getAllByRole('row')
      .slice(1)
      .map((row) => row.querySelector('td p')?.textContent)
      .filter(Boolean)
  }

  // The footer's "Showing X of Y invoices" line, with its spacing tidied
  const footerText = () => screen.getByText(/^Showing/).textContent?.replace(/\s+/g, ' ').trim()

  beforeEach(() => {
    list.invoices = LISTED_INVOICES
  })

  it('finds an invoice by its number, whatever the letter case', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    await user.type(searchBox(), 'inv-2026-0002')

    expect(listedInvoiceNumbers()).toEqual(['INV-2026-0002'])
    expect(footerText()).toBe('Showing 1 of 4 invoices')
  })

  it('finds every invoice for a hospital from part of its name', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    await user.type(searchBox(), 'tyger')

    // Both Tygerberg invoices, and neither of Groote Schuur's
    expect(listedInvoiceNumbers()).toEqual(['INV-2026-0002', 'INV-2026-0003'])
    expect(footerText()).toBe('Showing 2 of 4 invoices')
  })

  it('shows only invoices with the chosen status, and every invoice again for All Status', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    await user.selectOptions(statusFilter(), 'Paid')
    expect(listedInvoiceNumbers()).toEqual(['INV-2026-0002'])

    await user.selectOptions(statusFilter(), 'Draft')
    expect(listedInvoiceNumbers()).toEqual(['INV-2026-0003'])

    await user.selectOptions(statusFilter(), 'All')
    expect(listedInvoiceNumbers()).toEqual(['INV-2026-0001', 'INV-2026-0002', 'INV-2026-0003', 'INV-2026-0004'])
    expect(footerText()).toBe('Showing 4 of 4 invoices')
  })

  it('narrows a search further by status', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    // Tygerberg has a paid and a draft invoice, so the filter leaves only the paid one
    await user.type(searchBox(), 'tyger')
    await user.selectOptions(statusFilter(), 'Paid')

    expect(listedInvoiceNumbers()).toEqual(['INV-2026-0002'])
    expect(footerText()).toBe('Showing 1 of 4 invoices')
  })

  it('says so when nothing matches the search', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Invoices />)

    await user.type(searchBox(), 'INV-9999')

    screen.getByText('No invoices found.')
    expect(listedInvoiceNumbers()).toEqual([])
    expect(footerText()).toBe('Showing 0 of 4 invoices')
  })
})
// Managers look at invoices, while admins and sales reps also create and edit them 
describe('Invoices by role', () => {
  it.each([
    ['ADMIN', true],
    ['SALES_REP', true],
    ['MANAGER', false],
  ])('offers a %s Create Invoice, Edit Invoice and the form lists: %s', (role, offered) => {
    renderWithProviders(<Invoices />, { role })

    expect(!!screen.queryByRole('button', { name: /Create Invoice/ })).toBe(offered)
    expect(screen.queryAllByTitle('Edit Invoice').length > 0).toBe(offered)
    expect(formData.enabled).toBe(offered)
  })
})

/*
Testing Library. 2023. Async Methods. [Online]. Available at: https://testing-library.com/docs/dom-testing-library/api-async/ [Accessed 2 October 2026].
Testing Library. 2023. Firing Events. [Online]. Available at: https://testing-library.com/docs/dom-testing-library/api-events/ [Accessed 2 October 2026].
Testing Library. 2023. Introduction. [Online]. Available at: https://testing-library.com/docs/user-event/intro/ [Accessed 2 October 2026].
Testing Library. 2023. Querying Within Elements. [Online]. Available at: https://testing-library.com/docs/dom-testing-library/api-within/ [Accessed 2 October 2026].
Testing Library. 2023. Setup. [Online]. Available at: https://testing-library.com/docs/user-event/setup/ [Accessed 2 October 2026].
Testing Library. 2023. Utility APIs. [Online]. Available at: https://testing-library.com/docs/user-event/utility/ [Accessed 2 October 2026].
Testing Library. 2024. Options. [Online]. Available at: https://testing-library.com/docs/user-event/options/ [Accessed 2 October 2026].
Testing Library. 2025. API. [Online]. Available at: https://testing-library.com/docs/react-testing-library/api/ [Accessed 2 October 2026].
Testing Library. 2025. Convenience APIs. [Online]. Available at: https://testing-library.com/docs/user-event/convenience/ [Accessed 2 October 2026].
*/
