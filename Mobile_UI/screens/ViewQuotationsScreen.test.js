import { Alert } from 'react-native'
import { screen, userEvent, waitFor, within } from '@testing-library/react-native' // (Callstack, n.d.)
import ViewQuotationsScreen from './ViewQuotationsScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

const QUOTE_ID = 'a1b2c3d4-5e6f-4a7b-8c9d-0e1f2a3b4c41'
const EMPTY_QUOTE_ID = 'b2c3d4e5-6f7a-4b8c-9d0e-1f2a3b4c5d42'

// A sent quote as ListQuotes returns it, for 4 Panado at R25 and 2 Betadine at R20
const QUOTE = {
  id: QUOTE_ID,
  status: 'SENT',
  subtotal: 140,
  tax: 21,
  total: 161,
  createdAt: '2026-10-01T08:00:00Z',
  updatedAt: '2026-10-02T08:00:00Z',
  hospital: { id: 'hospital-1', name: 'Tygerberg Hospital' },
  createdBy: { id: 'user-1', firstName: 'Thandi', lastName: 'Nkosi' },
  items: [
    { product: { id: 'product-1', name: 'Panado 500mg', sku: 'PAN-500' }, quantity: 4, unitPrice: 25 },
    { product: { id: 'product-2', name: 'Betadine 100ml', sku: 'BET-100' }, quantity: 2, unitPrice: 20 },
  ],
}

// A quote saved without lines, as Mobile did before Create Quotation was fixed
const EMPTY_QUOTE = {
  ...QUOTE,
  id: EMPTY_QUOTE_ID,
  status: 'DRAFT',
  items: [],
}

// The details screen is only given an id, so it has to find its quote among the others in the list
const QUOTES = [EMPTY_QUOTE, QUOTE]

// What useListQuotes returns, set by setQuotes, plus stand-ins for its refetch, the server read and the update
const mockQuery = { current: undefined }
const mockRefetch = jest.fn()
const mockListQuotes = jest.fn()
const mockUpdateQuote = jest.fn()

jest.mock('@dataconnect/generated/react', () => ({ // (Jest, 2026)
  useListQuotes: () => mockQuery.current,
  useUpdateQuote: () => ({ mutateAsync: (...args) => mockUpdateQuote(...args) }),
}))

jest.mock('@dataconnect/generated', () => ({
  listQuotes: (...args) => mockListQuotes(...args),
}))

// Jest can't load Firebase's ESM build, so only the one value the screen uses is supplied
jest.mock('firebase/data-connect', () => ({ QueryFetchPolicy: { SERVER_ONLY: 'SERVER_ONLY' } }))

function setQuotes(quotes) {
  mockQuery.current = { data: { quotes }, isPending: false, error: null, refetch: mockRefetch }
}

function renderScreen(quoteId) {
  return renderWithProviders(
    <ViewQuotationsScreen navigation={createNavigation()} route={{ params: { quoteId } }} />,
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

// The lines between two headings
function linesBetween(from, to) {
  const lines = textLines()
  return lines.slice(lines.indexOf(from), lines.indexOf(to))
}

// The Status field can show the same word as an option, so the option is the match without a label of its own
async function chooseStatus(user, status) {
  await user.press(screen.getByRole('button', { name: 'Status' }))
  await user.press(screen.getAllByRole('button', { name: status }).find((button) => !button.props.accessibilityLabel))
}

beforeEach(() => {
  setQuotes(QUOTES)
  mockRefetch.mockReset().mockResolvedValue({})
  mockListQuotes.mockReset().mockResolvedValue({ data: { quotes: QUOTES } })
  mockUpdateQuote.mockReset().mockResolvedValue({ quote_update: { id: QUOTE_ID } })
  jest.spyOn(Alert, 'alert').mockImplementation(() => {})
})

afterEach(() => {
  jest.restoreAllMocks()
})

describe('ViewQuotationsScreen', () => {
  it('shows the real details of the quote whose id it was given', () => {
    renderScreen(QUOTE_ID)

    screen.getByText('Sent')
    // Quotes have no number of their own, so QT- and the first 8 characters of the id are shown, as in the list
    expect(linesBetween('Client Information', 'Line Items')).toEqual([
      'Client Information',
      'Hospital',
      'Tygerberg Hospital',
      'Created By',
      'Thandi Nkosi',
      'Quotation Information',
      'Quote Number',
      'QT-A1B2C3D4',
      'Created',
      '01 Oct 2026',
      'Subtotal',
      'R 140.00',
      'Tax',
      'R 21.00',
      'Total',
      'R 161.00',
    ])
  })

  it("lists the quote's lines with their product, quantity, unit price and subtotal", () => {
    renderScreen(QUOTE_ID)

    expect(linesBetween('Line Items', 'Edit Quotation')).toEqual([
      'Line Items',
      'Panado 500mg (PAN-500)',
      '4 × R 25.00',
      'Line Subtotal: R 100.00',
      'Betadine 100ml (BET-100)',
      '2 × R 20.00',
      'Line Subtotal: R 40.00',
    ])
  })

  it('says so when the quote has no lines', () => {
    renderScreen(EMPTY_QUOTE_ID)

    expect(linesBetween('Line Items', 'Edit Quotation')).toEqual(['Line Items', 'No line items on this quotation.'])
  })

  describe('editing the status', () => {
    it('turns only the status into a field, starting on the saved status', async () => {
      const user = userEvent.setup()
      renderScreen(QUOTE_ID)

      await user.press(screen.getByText('Edit Quotation'))

      // The only field with a label of its own
      expect(screen.getAllByLabelText(/./).map((field) => field.props.accessibilityLabel)).toEqual(['Status'])
      within(screen.getByRole('button', { name: 'Status' })).getByText('Sent')
    })

    it('shows a Status field above Save Changes, and saves the status picked from its four options', async () => {
      const user = userEvent.setup()
      renderScreen(QUOTE_ID)

      // Nothing can be changed until Edit Quotation is pressed
      expect(screen.queryByRole('button', { name: 'Status' })).toBeNull()

      await user.press(screen.getByText('Edit Quotation'))

      // Right above Save Changes, where the user is after pressing Edit, rather than off screen at the top
      const lines = textLines()
      const saveAt = lines.indexOf('Save Changes')
      expect(lines.slice(saveAt - 2, saveAt)).toEqual(['Status', 'Sent'])

      await user.press(screen.getByRole('button', { name: 'Status' }))
      // The options are the only buttons without a label of their own
      const options = screen.getAllByRole('button').filter((button) => !button.props.accessibilityLabel)
      expect(options.map((option) => textOf(within(option).getByText(/\w/)))).toEqual(['Draft', 'Sent', 'Accepted', 'Rejected'])

      await user.press(options[2])
      within(screen.getByRole('button', { name: 'Status' })).getByText('Accepted')

      await user.press(screen.getByText('Save Changes'))
      await waitFor(() => expect(mockUpdateQuote).toHaveBeenCalledTimes(1))
      expect(mockUpdateQuote).toHaveBeenCalledWith({ id: QUOTE_ID, status: 'ACCEPTED' })
    })

    it('saves the new status in one update, reloads from the server and shows it', async () => {
      // The list read after saving has the quote as it was saved
      mockRefetch.mockImplementation(async () => setQuotes([EMPTY_QUOTE, { ...QUOTE, status: 'ACCEPTED' }]))
      const user = userEvent.setup()
      renderScreen(QUOTE_ID)

      await user.press(screen.getByText('Edit Quotation'))
      await chooseStatus(user, 'Accepted')
      await user.press(screen.getByText('Save Changes'))

      await waitFor(() => expect(Alert.alert).toHaveBeenCalledWith('Success', 'Quotation has been updated.'))
      expect(mockUpdateQuote).toHaveBeenCalledTimes(1)
      expect(mockUpdateQuote).toHaveBeenCalledWith({ id: QUOTE_ID, status: 'ACCEPTED' })
      // Refetch alone hands back Data Connect's earlier copy, so the list is read from the server first
      expect(mockListQuotes).toHaveBeenCalledWith({ fetchPolicy: 'SERVER_ONLY' })
      expect(mockListQuotes.mock.invocationCallOrder[0]).toBeLessThan(mockRefetch.mock.invocationCallOrder[0])

      // Back to the details, showing the saved status
      expect(screen.queryByText('Save Changes')).toBeNull()
      screen.getByText('Accepted')
    })

    it.each([
      ['the update fails', () => mockUpdateQuote.mockRejectedValueOnce(new Error('permission denied for table quote'))],
      // The quote was deleted in the meantime, so the update finds nothing to change rather than failing
      ['the update finds no quote', () => mockUpdateQuote.mockResolvedValueOnce({ quote_update: null })],
    ])('stays in edit mode with the chosen status when %s', async (_, failSave) => {
      failSave()
      const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
      const user = userEvent.setup()
      renderScreen(QUOTE_ID)

      await user.press(screen.getByText('Edit Quotation'))
      await chooseStatus(user, 'Rejected')
      await user.press(screen.getByText('Save Changes'))

      // The user gets a plain message and the real error only goes to the console
      await waitFor(() => expect(Alert.alert).toHaveBeenCalledWith('Error', 'Could not update the quote. Please try again.'))
      expect(consoleError).toHaveBeenCalledWith(expect.any(String), expect.any(Error))
      expect(JSON.stringify(Alert.alert.mock.calls)).not.toContain('permission denied')
      screen.getByText('Save Changes')
      within(screen.getByRole('button', { name: 'Status' })).getByText('Rejected')
      // Nothing changed, so nothing is reloaded
      expect(mockListQuotes).not.toHaveBeenCalled()
    })

    it('throws away the unsaved status on Cancel, so the next edit starts from the saved one', async () => {
      const user = userEvent.setup()
      renderScreen(QUOTE_ID)

      await user.press(screen.getByText('Edit Quotation'))
      await chooseStatus(user, 'Rejected')
      await user.press(screen.getByText('Cancel'))

      expect(mockUpdateQuote).not.toHaveBeenCalled()
      screen.getByText('Sent')

      await user.press(screen.getByText('Edit Quotation'))
      within(screen.getByRole('button', { name: 'Status' })).getByText('Sent')
    })
  })
})
// Managers look at a quotation, while admins and sales reps also edit it 
describe('ViewQuotationsScreen by role', () => {
  it.each([
    ['ADMIN', true],
    ['SALES_REP', true],
    ['MANAGER', false],
  ])('offers a %s Edit Quotation: %s', (role, offered) => {
    renderWithProviders(
      <ViewQuotationsScreen navigation={createNavigation()} route={{ params: { quoteId: QUOTE_ID } }} />,
      { role },
    )

    screen.getByText('Back to Quotations')
    expect(screen.queryByText('Edit Quotation') !== null).toBe(offered)
  })
})
/*
Callstack. n.d. Queries. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api/queries [Accessed 2 October 2026].
Jest. 2026. Mock Functions. [Online]. Available at: https://jestjs.io/docs/mock-function-api [Accessed 2 October 2026].
*/