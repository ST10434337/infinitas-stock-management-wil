import { Alert } from 'react-native'
import { screen, userEvent, waitFor, within } from '@testing-library/react-native'
import CreateQuotationScreen from './CreateQuotationScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

const HOSPITAL_ID = '1d3f5a7c-9e0b-4c2d-8f4a-6b8d0f2a4c11'
const PANADO_ID = '2e4a6b8d-0f1c-4d3e-9a5b-7c9e1a3b5d12'
const BETADINE_ID = '3f5b7c9e-1a2d-4e4f-8b6c-8d0f2b4c6e13'
const GAUZE_ID = '4a6c8d0f-2b3e-4f5a-9c7d-9e1a3c5d7f14'
const QUOTE_ID = '5b7d9e1a-3c4f-4a6b-8d8e-0f2b4d6e8a15'

// What GetQuoteFormData returns: hospitals, and the active products that can be quoted with their landed cost
// The hospital each test picks is listed second, so a form that always sent the first would be caught
const mockFormData = {
  hospitals: [
    { id: '6c8e0f2b-4d5a-4b7c-9e9f-1a3c5e7f9b16', name: 'Groote Schuur Hospital', customerCode: 'GSH-001' },
    { id: HOSPITAL_ID, name: 'Tygerberg Hospital', customerCode: 'TYG-001' },
  ],
  products: [
    { id: PANADO_ID, name: 'Panado 500mg', sku: 'PAN-500', nappiCode: '704522001', unit: 'box', landedCost: 25 },
    { id: BETADINE_ID, name: 'Betadine 100ml', sku: 'BET-100', nappiCode: null, unit: 'bottle', landedCost: 12.5 },
    // No landed cost yet, so its price starts at 0
    { id: GAUZE_ID, name: 'Gauze Swabs', sku: 'GAU-010', nappiCode: null, unit: 'pack', landedCost: null },
  ],
}

// Stand-ins for the mutations' mutateAsync, set in beforeEach
const mockCreateQuote = jest.fn()
const mockCreateQuoteItem = jest.fn()
const mockDeleteDraftQuote = jest.fn()

jest.mock('@dataconnect/generated/react', () => ({
  useGetQuoteFormData: () => ({ data: mockFormData, isPending: false }),
  useCreateQuote: () => ({ mutateAsync: (...args) => mockCreateQuote(...args) }),
  useCreateQuoteItem: () => ({ mutateAsync: (...args) => mockCreateQuoteItem(...args) }),
  useDeleteDraftQuote: () => ({ mutateAsync: (...args) => mockDeleteDraftQuote(...args) }),
}))

const FRIENDLY_ERROR = 'Could not create the quote. Please try again.'
const PARTLY_SAVED = 'The quote may have been partially created. Please check the quotations list before trying again.'

function textOf(element) {
  return [element.props.children].flat().join('')
}

// Opens a line's product pop-up and picks the option with this name
// Another line's Product button can show the same name, so the option is the match without a label of its own
async function chooseProduct(user, lineIndex, name) {
  await user.press(screen.getAllByRole('button', { name: 'Product' })[lineIndex])
  await user.press(screen.getAllByRole('button', { name }).find((button) => !button.props.accessibilityLabel))
}

// Replaces what is in one of a line's boxes
async function setLineField(user, label, lineIndex, value) {
  const input = screen.getAllByLabelText(label)[lineIndex]
  await user.clear(input)
  if (value) await user.paste(input, value)
}

// Opens a line's product pop-up and reads its options (the only buttons without their own label), then closes it with the first (Jest, 2026)
async function productOptions(user) {
  await user.press(screen.getAllByRole('button', { name: 'Product' })[0])
  const options = screen.getAllByRole('button').filter((button) => !button.props.accessibilityLabel)
  const names = options.map((option) => textOf(within(option).getByText(/\w/)))
  await user.press(options[0])
  return names
}

function lineSubtotals() {
  return screen.queryAllByText(/^Line Subtotal: /).map(textOf)
}

// The amount beside a label in the summary
function summaryValue(label) {
  const lines = screen.queryAllByText(/./).map(textOf)
  return lines[lines.indexOf(label) + 1]
}

function addLine(user) {
  return user.press(screen.getByText('Add Line'))
}

function save(user) {
  return user.press(screen.getByText('Save Quotation'))
}

// A complete quote: Tygerberg, 4 Panado at its landed cost of R25 and 2 Betadine quoted at R20 instead of R12.50
async function fillQuote(user) {
  await user.press(screen.getByText('Tygerberg Hospital'))
  await chooseProduct(user, 0, 'Panado 500mg (PAN-500)')
  await setLineField(user, 'Quantity', 0, '4')
  await addLine(user)
  await chooseProduct(user, 1, 'Betadine 100ml (BET-100)')
  await setLineField(user, 'Quantity', 1, '2')
  await setLineField(user, 'Unit Price', 1, '20')
}

let navigation

beforeEach(() => {
  mockCreateQuote.mockReset().mockResolvedValue({ quote_insert: { id: QUOTE_ID } })
  mockCreateQuoteItem.mockReset().mockResolvedValue({ quoteItem_insert: { quoteId: QUOTE_ID } })
  mockDeleteDraftQuote.mockReset().mockResolvedValue({ quote_deleteMany: 1 })
  // Each press waits a short real time by default, so the clock is faked and moved on by userEvent instead (advanceTimers below)
  jest.useFakeTimers()
  jest.spyOn(Alert, 'alert').mockImplementation(() => {})
  navigation = createNavigation()
  renderWithProviders(<CreateQuotationScreen navigation={navigation} />)
})

afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
})

describe('CreateQuotationScreen', () => {
  it('offers the active products from the quote form data by name and SKU', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    // GetQuoteFormData only returns active products, so an inactive one can't be offered
    expect(await productOptions(user)).toEqual([
      'Panado 500mg (PAN-500)',
      'Betadine 100ml (BET-100)',
      'Gauze Swabs (GAU-010)',
    ])
  })

  it("starts each line at its product's landed cost, and works out the line subtotals and quotation totals", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await chooseProduct(user, 0, 'Panado 500mg (PAN-500)')
    await addLine(user)
    await chooseProduct(user, 1, 'Betadine 100ml (BET-100)')
    await addLine(user)
    await chooseProduct(user, 2, 'Gauze Swabs (GAU-010)')
    // Gauze has no landed cost, so its price starts at 0
    expect(screen.getAllByLabelText('Unit Price').map((input) => input.props.value)).toEqual(['25', '12.5', '0'])

    await setLineField(user, 'Quantity', 0, '4')
    await setLineField(user, 'Quantity', 1, '2')
    await setLineField(user, 'Unit Price', 1, '20')

    // 4 × R25, 2 × R20 and 1 × R0
    expect(lineSubtotals()).toEqual(['Line Subtotal: R 100.00', 'Line Subtotal: R 40.00', 'Line Subtotal: R 0.00'])
    // R140 plus 15% VAT
    expect(summaryValue('Subtotal')).toBe('R 140.00')
    expect(summaryValue('VAT (15%)')).toBe('R 21.00')
    expect(summaryValue('Grand Total')).toBe('R 161.00')
  })

  it('saves the quote and then each of its lines at the prices shown, then goes back', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillQuote(user)
    await save(user)

    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledTimes(1))
    // A new quote starts as a draft, and the server records who created it from the signed-in user
    expect(mockCreateQuote).toHaveBeenCalledTimes(1)
    expect(mockCreateQuote).toHaveBeenCalledWith({
      hospitalId: HOSPITAL_ID,
      status: 'DRAFT',
      subtotal: 140,
      tax: 21,
      total: 161,
    })
    expect(mockCreateQuoteItem.mock.calls).toEqual([
      [{ quoteId: QUOTE_ID, productId: PANADO_ID, quantity: 4, unitPrice: 25 }],
      [{ quoteId: QUOTE_ID, productId: BETADINE_ID, quantity: 2, unitPrice: 20 }],
    ])
    // Every line saved, so there is nothing to undo
    expect(mockDeleteDraftQuote).not.toHaveBeenCalled()
    expect(Alert.alert).toHaveBeenCalledWith('Success', 'Quotation saved successfully!')
  })

  it.each([
    ['a hospital', 'Please select a hospital from the list.', async () => {}],
    // A second line left without a product, so every line is checked and not just the first
    ['a product on every line', 'Please select a product for each line item.', async (user) => {
      await user.press(screen.getByText('Tygerberg Hospital'))
      await addLine(user)
    }],
  ])('does not save without %s', async (_, message, fillRest) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await chooseProduct(user, 0, 'Panado 500mg (PAN-500)')
    await fillRest(user)
    await save(user)

    expect(Alert.alert).toHaveBeenCalledWith('Missing Information', message)
    expect(mockCreateQuote).not.toHaveBeenCalled()
  })

  it.each(['', '0', '-1', '2.5', 'abc'])('does not save a quantity of %p or count it in the totals', async (quantity) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillQuote(user)
    await setLineField(user, 'Quantity', 1, quantity)

    // Counted as nothing rather than guessed at, so only Panado's 4 × R25 is in the totals
    expect(lineSubtotals()).toEqual(['Line Subtotal: R 100.00', 'Line Subtotal: R 0.00'])
    expect(summaryValue('Subtotal')).toBe('R 100.00')

    await save(user)

    expect(Alert.alert).toHaveBeenCalledWith('Invalid Information', 'Quantity on line 2 must be a whole number greater than 0.')
    expect(mockCreateQuote).not.toHaveBeenCalled()
  })

  it.each(['', '-1', '12.345', 'abc'])('does not save a unit price of %p', async (unitPrice) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillQuote(user)
    await setLineField(user, 'Unit Price', 1, unitPrice)
    await save(user)

    expect(Alert.alert).toHaveBeenCalledWith(
      'Invalid Information',
      'Unit Price on line 2 must be a number of 0 or more, with at most 2 decimals.',
    )
    expect(mockCreateQuote).not.toHaveBeenCalled()
  })

  it('saves a unit price of 0 as a deliberate price rather than putting the landed cost back', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillQuote(user)
    await setLineField(user, 'Unit Price', 0, '0')
    await save(user)

    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledTimes(1))
    // Only Betadine's 2 × R20 is charged
    expect(mockCreateQuote).toHaveBeenCalledWith(expect.objectContaining({ subtotal: 40, tax: 6, total: 46 }))
    expect(mockCreateQuoteItem.mock.calls[0]).toEqual([{ quoteId: QUOTE_ID, productId: PANADO_ID, quantity: 4, unitPrice: 0 }])
  })

  it('does not save the same product on two lines, and says why', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    // Panado on both lines, at different prices, which a quote can't hold
    await fillQuote(user)
    await chooseProduct(user, 1, 'Panado 500mg (PAN-500)')
    await save(user)

    expect(Alert.alert).toHaveBeenCalledWith('Duplicate Product', "You can't select the same product twice.")
    expect(mockCreateQuote).not.toHaveBeenCalled()
  })

  it('shows a friendly message, keeps the form and undoes nothing when the quote cannot be created', async () => {
    const saveError = new Error('permission denied for table quote')
    // Only the first attempt fails, so trying again succeeds
    mockCreateQuote.mockRejectedValueOnce(saveError)
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillQuote(user)
    await save(user)

    // The user gets a plain message and the database's own text only goes to the console
    await waitFor(() => expect(Alert.alert).toHaveBeenCalledWith('Error', FRIENDLY_ERROR))
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), saveError)
    expect(JSON.stringify(Alert.alert.mock.calls)).not.toContain('permission denied')
    // No quote was created, so no lines were saved and there is nothing to delete
    expect(mockCreateQuoteItem).not.toHaveBeenCalled()
    expect(mockDeleteDraftQuote).not.toHaveBeenCalled()
    expect(navigation.goBack).not.toHaveBeenCalled()

    // The form kept what was entered, so trying again saves the whole quote
    await save(user)
    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledTimes(1))
    expect(mockCreateQuote).toHaveBeenCalledTimes(2)
  })

  it('deletes the new draft quote when one of its lines cannot be saved, then lets you try again', async () => {
    const lineError = new Error('insert or update on table "quote_item" violates foreign key constraint')
    // The first line saves but the second fails, which would leave a quote with only part of its lines
    mockCreateQuoteItem.mockResolvedValueOnce({ quoteItem_insert: { quoteId: QUOTE_ID } }).mockRejectedValueOnce(lineError)
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillQuote(user)
    await save(user)

    // The draft and the line already saved are deleted, so it is as if nothing was saved
    await waitFor(() => expect(Alert.alert).toHaveBeenCalledWith('Error', FRIENDLY_ERROR))
    expect(mockDeleteDraftQuote).toHaveBeenCalledTimes(1)
    expect(mockDeleteDraftQuote).toHaveBeenCalledWith({ id: QUOTE_ID })
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), lineError)
    expect(JSON.stringify(Alert.alert.mock.calls)).not.toContain('foreign key')
    // Success is only shown, and the screen only closed, once every line has saved
    expect(Alert.alert).not.toHaveBeenCalledWith('Success', expect.anything())
    expect(navigation.goBack).not.toHaveBeenCalled()

    // Trying again saves the whole quote
    await save(user)
    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledTimes(1))
    expect(mockCreateQuote).toHaveBeenCalledTimes(2)
    expect(mockCreateQuoteItem).toHaveBeenCalledTimes(4)
  })

  it('says the quote may be partly saved when a line fails and the draft cannot be deleted either', async () => {
    const lineError = new Error('insert or update on table "quote_item" violates foreign key constraint')
    const cleanupError = new Error('Only your own draft quotes can be deleted.')
    mockCreateQuoteItem.mockResolvedValueOnce({ quoteItem_insert: { quoteId: QUOTE_ID } }).mockRejectedValueOnce(lineError)
    mockDeleteDraftQuote.mockRejectedValueOnce(cleanupError)
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillQuote(user)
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
})
// Jest. 2026. Expect. [Online]. Available at: https://jestjs.io/docs/expect [Accessed 2 October 2026].