import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { renderWithProviders } from '../../../test/utils'
import Quotations from './Quotations'

const HOSPITAL_ID = '1d3f5a7c-9e0b-4c2d-8f4a-6b8d0f2a4c11'
const PANADO_ID = '2e4a6b8d-0f1c-4d3e-9a5b-7c9e1a3b5d12'
const BETADINE_ID = '3f5b7c9e-1a2d-4e4f-8b6c-8d0f2b4c6e13'
const GAUZE_ID = '4a6c8d0f-2b3e-4f5a-9c7d-9e1a3c5d7f14'
const QUOTE_ID = '5b7d9e1a-3c4f-4a6b-8d8e-0f2b4d6e8a15'

// The quote form's data: hospitals, and the products that can be quoted with their landed cost
const QUOTE_FORM_DATA = {
  hospitals: [
    { id: '6c8e0f2b-4d5a-4b7c-9e9f-1a3c5e7f9b16', name: 'Groote Schuur Hospital', customerCode: 'GSH-001' },
    { id: HOSPITAL_ID, name: 'Tygerberg Hospital', customerCode: 'TYG-001' },
  ],
  products: [
    { id: PANADO_ID, name: 'Panado 500mg', sku: 'PAN-500', nappiCode: '704522001', unit: 'box', landedCost: 25 },
    { id: BETADINE_ID, name: 'Betadine 100ml', sku: 'BET-100', nappiCode: null, unit: 'bottle', landedCost: 12.5 },
    // No landed cost yet, so its price starts at R0
    { id: GAUZE_ID, name: 'Gauze Swabs', sku: 'GAU-010', nappiCode: null, unit: 'pack', landedCost: null },
  ],
}

// Stand-ins for the quote list's refetch and the mutations' mutateAsync
const mocks = vi.hoisted(() => ({
  refetchQuotes: vi.fn(),
  createQuote: vi.fn(),
  createQuoteItem: vi.fn(),
  deleteDraftQuote: vi.fn(),
}))

vi.mock('@dataconnect/generated/react', () => ({
  useListQuotes: () => ({ data: { quotes: [] }, isLoading: false, error: null, refetch: mocks.refetchQuotes }),
  useGetQuoteFormData: () => ({ data: QUOTE_FORM_DATA }),
  useCreateQuote: () => ({ mutateAsync: mocks.createQuote }),
  useCreateQuoteItem: () => ({ mutateAsync: mocks.createQuoteItem }),
  useDeleteDraftQuote: () => ({ mutateAsync: mocks.deleteDraftQuote }),
}))

// The form's labels aren't linked to their inputs, so find the visible label and take the field beside it
function field(label: string) {
  const input = screen.getByText(label).parentElement?.querySelector('input, select')
  if (!input) throw new Error(`No field found next to the label "${label}"`)
  return input as HTMLInputElement | HTMLSelectElement
}

// Every quote line has its own Product, Qty and Unit Price fields, so pick the line by position
function lineField(label: 'Product' | 'Qty' | 'Unit Price (R)', lineIndex: number) {
  const input = screen.getAllByText(label)[lineIndex]?.parentElement?.querySelector('input, select')
  if (!input) throw new Error(`No "${label}" field on line ${lineIndex + 1}`)
  return input as HTMLInputElement | HTMLSelectElement
}

// Number boxes snap back to a default when cleared, so type over the current value instead of clearing it
async function typeOver(user: UserEvent, input: HTMLInputElement | HTMLSelectElement, value: string) {
  await user.type(input, value, { initialSelectionStart: 0, initialSelectionEnd: input.value.length })
}

// Opens the create form and chooses the hospital, which every complete quote needs
async function openFormForHospital(user: UserEvent) {
  await user.click(screen.getByRole('button', { name: 'Create Quotation' }))
  await user.selectOptions(field('Database Hospital Selector *'), 'Tygerberg Hospital (TYG-001)')
}

beforeEach(() => {
  mocks.refetchQuotes.mockReset().mockResolvedValue({ data: { quotes: [] } })
  mocks.createQuote.mockReset().mockResolvedValue({ quote_insert: { id: QUOTE_ID } })
  mocks.createQuoteItem.mockReset().mockResolvedValue({ quoteItem_insert: { quoteId: QUOTE_ID } })
  mocks.deleteDraftQuote.mockReset().mockResolvedValue({ quoteItem_deleteMany: 1, quote_deleteMany: 1 })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Create Quotation', () => {
  it('saves the quote and then each of its lines, then closes the form and refreshes the list', async () => {
    // delay: null skips the pause between keystrokes, which makes typing slow
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Quotations />)

    await openFormForHospital(user)

    // Choosing a product fills its price in with the landed cost
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    expect(lineField('Unit Price (R)', 0).value).toBe('25')
    await typeOver(user, lineField('Qty', 0), '4')

    // A second line quoted above its landed cost of R12.50
    await user.click(screen.getByRole('button', { name: 'Add Product' }))
    await user.selectOptions(lineField('Product', 1), 'Betadine 100ml (BET-100)')
    await typeOver(user, lineField('Unit Price (R)', 1), '20')
    await typeOver(user, lineField('Qty', 1), '2')

    // 4 × R25 + 2 × R20 = R140, plus 15% VAT
    expect(screen.getByText('Grand Total:').nextElementSibling?.textContent).toBe('R 161,00')

    await user.click(screen.getByRole('button', { name: 'Create Quote' }))

    // The form closes once the save has finished
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Create New Quotation' })).toBeNull())

    // A new quote starts as a draft, and the server records who created it from the signed-in user
    expect(mocks.createQuote).toHaveBeenCalledExactlyOnceWith({
      hospitalId: HOSPITAL_ID,
      status: 'DRAFT',
      subtotal: 140,
      tax: 21,
      total: 161,
    })
    // Each line is saved against the new quote at the price shown in its box
    expect(mocks.createQuoteItem.mock.calls).toEqual([
      [{ quoteId: QUOTE_ID, productId: PANADO_ID, quantity: 4, unitPrice: 25 }],
      [{ quoteId: QUOTE_ID, productId: BETADINE_ID, quantity: 2, unitPrice: 20 }],
    ])
    // Every line saved, so there is nothing to undo
    expect(mocks.deleteDraftQuote).not.toHaveBeenCalled()
    // The list is reloaded so the new quote shows up
    expect(mocks.refetchQuotes).toHaveBeenCalledOnce()
  })

  it('puts the landed cost back when a price is set to 0, and quotes R0 for a product with no landed cost', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Quotations />)
    await openFormForHospital(user)

    // Panado's price is set to 0, then filled back in with its landed cost once the box is left
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await typeOver(user, lineField('Unit Price (R)', 0), '0')
    await user.tab()
    expect(lineField('Unit Price (R)', 0).value).toBe('25')

    // Gauze has no landed cost, so its price stays at R0
    await user.click(screen.getByRole('button', { name: 'Add Product' }))
    await user.selectOptions(lineField('Product', 1), 'Gauze Swabs (GAU-010)')
    expect(lineField('Unit Price (R)', 1).value).toBe('0')
    await user.click(screen.getByRole('button', { name: 'Create Quote' }))

    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Create New Quotation' })).toBeNull())

    // Only Panado adds to the totals, and Gauze is saved at R0
    expect(mocks.createQuote).toHaveBeenCalledExactlyOnceWith({
      hospitalId: HOSPITAL_ID,
      status: 'DRAFT',
      subtotal: 25,
      tax: 3.75,
      total: 28.75,
    })
    expect(mocks.createQuoteItem.mock.calls).toEqual([
      [{ quoteId: QUOTE_ID, productId: PANADO_ID, quantity: 1, unitPrice: 25 }],
      [{ quoteId: QUOTE_ID, productId: GAUZE_ID, quantity: 1, unitPrice: 0 }],
    ])
  })

  it('does not save without a hospital', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Quotations />)

    // A product is chosen but the hospital is left empty
    await user.click(screen.getByRole('button', { name: 'Create Quotation' }))
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(screen.getByRole('button', { name: 'Create Quote' }))

    expect(mocks.createQuote).not.toHaveBeenCalled()
    // Still says Create Quote rather than Creating Quote, so the save never started
    screen.getByRole('button', { name: 'Create Quote' })
  })

  it('does not save when a line has no product', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Quotations />)

    // A second line left empty, so every line is checked and not just the first
    await openFormForHospital(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(screen.getByRole('button', { name: 'Add Product' }))
    await user.click(screen.getByRole('button', { name: 'Create Quote' }))

    expect(mocks.createQuote).not.toHaveBeenCalled()
    screen.getByRole('button', { name: 'Create Quote' })
  })

  it('does not save the same product on two lines, and says why', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Quotations />)

    // Panado chosen on both lines
    await openFormForHospital(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(screen.getByRole('button', { name: 'Add Product' }))
    await user.selectOptions(lineField('Product', 1), 'Panado 500mg (PAN-500)')
    await user.click(screen.getByRole('button', { name: 'Create Quote' }))

    // Stopped before the quote is created, so there is nothing to undo
    await screen.findByText("You can't select the same product twice.")
    expect(mocks.createQuote).not.toHaveBeenCalled()
  })

  it('shows a clean error, keeps the form filled in and undoes nothing when the quote cannot be created', async () => {
    const saveError = new Error('permission denied for table quote')
    mocks.createQuote.mockRejectedValueOnce(saveError)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Quotations />)

    await openFormForHospital(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(screen.getByRole('button', { name: 'Create Quote' }))

    // The user gets a plain message and the database's own text only goes to the console
    await screen.findByText('Could not create the quote. Please try again.')
    expect(screen.queryByText(/permission denied/)).toBeNull()
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), saveError)

    // The form stays open with what was entered
    expect(field('Database Hospital Selector *').value).toBe(HOSPITAL_ID)
    expect(lineField('Product', 0).value).toBe(PANADO_ID)

    // No quote was created, so no lines are saved and there is nothing to delete
    expect(mocks.createQuoteItem).not.toHaveBeenCalled()
    expect(mocks.deleteDraftQuote).not.toHaveBeenCalled()
  })

  it('deletes the new draft quote when one of its lines cannot be saved, then lets you try again', async () => {
    const lineError = new Error('insert or update on table "quote_item" violates foreign key constraint')
    // The first line saves but the second fails, which would leave a quote with only part of its lines
    mocks.createQuoteItem.mockResolvedValueOnce({ quoteItem_insert: { quoteId: QUOTE_ID } }).mockRejectedValueOnce(lineError)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Quotations />)

    await openFormForHospital(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(screen.getByRole('button', { name: 'Add Product' }))
    await user.selectOptions(lineField('Product', 1), 'Betadine 100ml (BET-100)')
    await user.click(screen.getByRole('button', { name: 'Create Quote' }))

    // The draft and the line already saved are deleted, so it is as if nothing was saved
    await screen.findByText('Could not create the quote. Please try again.')
    expect(mocks.deleteDraftQuote).toHaveBeenCalledExactlyOnceWith({ id: QUOTE_ID })
    expect(screen.queryByText(/foreign key/)).toBeNull()
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), lineError)

    // The form kept what was entered, so trying again saves the whole quote and closes the form
    await user.click(screen.getByRole('button', { name: 'Create Quote' }))
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Create New Quotation' })).toBeNull())
    expect(mocks.createQuote).toHaveBeenCalledTimes(2)
    expect(mocks.createQuoteItem).toHaveBeenCalledTimes(4)
    expect(mocks.deleteDraftQuote).toHaveBeenCalledOnce()
  })

  it('says the quote may be partly saved when a line fails and the draft cannot be deleted either', async () => {
    const lineError = new Error('insert or update on table "quote_item" violates foreign key constraint')
    const cleanupError = new Error('Only your own draft quotes can be deleted.')
    // The second line fails, and so does deleting the draft that was left behind
    mocks.createQuoteItem.mockResolvedValueOnce({ quoteItem_insert: { quoteId: QUOTE_ID } }).mockRejectedValueOnce(lineError)
    mocks.deleteDraftQuote.mockRejectedValueOnce(cleanupError)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Quotations />)

    await openFormForHospital(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(screen.getByRole('button', { name: 'Add Product' }))
    await user.selectOptions(lineField('Product', 1), 'Betadine 100ml (BET-100)')
    await user.click(screen.getByRole('button', { name: 'Create Quote' }))

    // The user is told to check the list, and neither database message is shown
    await screen.findByText('The quote may have been partially created. Please check the quotations list before trying again.')
    expect(screen.queryByText(/foreign key|Only your own draft/)).toBeNull()

    // Both the failed line and the failed undo are logged
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), lineError)
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), cleanupError)

    // The list is reloaded so the partly saved quote can be found there, and the form stays open to show the message
    expect(mocks.refetchQuotes).toHaveBeenCalledOnce()
    screen.getByRole('heading', { name: 'Create New Quotation' })
  })

  it('only saves once when Create Quote is double-clicked, and cannot be closed while saving', async () => {
    // The save waits until the test lets it finish, so the form can be checked partway through
    let finishSave!: (result: { quote_insert: { id: string } }) => void
    mocks.createQuote.mockReturnValueOnce(new Promise((resolve) => { finishSave = resolve }))
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Quotations />)

    await openFormForHospital(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.dblClick(screen.getByRole('button', { name: 'Create Quote' }))

    // While saving, the form can't be submitted again or closed
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Creating Quote...' }).disabled).toBe(true)
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Cancel' }).disabled).toBe(true)
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Close' }).disabled).toBe(true)

    // Once the save finishes, only one quote and one line were saved
    finishSave({ quote_insert: { id: QUOTE_ID } })
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Create New Quotation' })).toBeNull())
    expect(mocks.createQuote).toHaveBeenCalledOnce()
    expect(mocks.createQuoteItem).toHaveBeenCalledOnce()
  })

  it.each(['Cancel', 'Close'])('closes without saving when %s is clicked, and reopens with an empty form', async (button) => {
    // The first save fails, so the form is left filled in with an error showing
    mocks.createQuote.mockRejectedValueOnce(new Error('Failed to fetch'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<Quotations />)

    // Two lines, so reopening can show the lines were reset too
    await openFormForHospital(user)
    await user.selectOptions(lineField('Product', 0), 'Panado 500mg (PAN-500)')
    await user.click(screen.getByRole('button', { name: 'Add Product' }))
    await user.selectOptions(lineField('Product', 1), 'Betadine 100ml (BET-100)')
    await user.click(screen.getByRole('button', { name: 'Create Quote' }))
    await screen.findByText('Could not create the quote. Please try again.')

    // Closing never submits the form, so only the failed attempt reached the save
    await user.click(screen.getByRole('button', { name: button }))
    expect(screen.queryByRole('heading', { name: 'Create New Quotation' })).toBeNull()
    expect(mocks.createQuote).toHaveBeenCalledOnce()

    // Reopening starts again with no hospital, one empty line and no old error
    await user.click(screen.getByRole('button', { name: 'Create Quotation' }))
    expect(field('Database Hospital Selector *').value).toBe('')
    expect(screen.getAllByText('Product')).toHaveLength(1)
    expect(lineField('Product', 0).value).toBe('')
    expect(screen.queryByText('Could not create the quote. Please try again.')).toBeNull()
  })
})
