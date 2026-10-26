import { screen, userEvent, within } from '@testing-library/react-native' // (Callstack, n.d.)
import InvoicesScreen from './InvoicesScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

// What useListInvoices returns, set by renderScreen for each test
const mockQuery = { current: { data: undefined, isPending: false, error: null } }

jest.mock('@dataconnect/generated/react', () => ({ // (Jest, 2026)
  useListInvoices: () => mockQuery.current,
}))

const SEARCH_PLACEHOLDER = 'Search invoice or client...'
const NO_MATCH = 'No invoices found.'

// One invoice as ListInvoices returns it, where only the number, status and hospital matter here
function invoice({ invoiceNumber, status, hospital }) {
  return {
    id: `invoice-${invoiceNumber}`,
    invoiceNumber,
    status,
    subtotal: 200,
    tax: 30,
    total: 230,
    createdAt: '2026-09-20T08:00:00Z',
    dueDate: '2026-10-20',
    hospital: { id: `hospital-${hospital}`, name: hospital },
    order: null,
    createdBy: { id: 'user-1', firstName: 'Anna', lastName: 'Smit' },
    items: [],
  }
}

// In the order ListInvoices returned them (not by number), with two paid invoices and three at Tygerberg
const INVOICES = [
  invoice({ invoiceNumber: 'INV-2026-0103', status: 'PENDING', hospital: 'Tygerberg Hospital' }),
  invoice({ invoiceNumber: 'INV-2026-0101', status: 'PAID', hospital: 'Groote Schuur Hospital' }),
  invoice({ invoiceNumber: 'INV-2026-0106', status: 'OVERDUE', hospital: 'Tygerberg Hospital' }),
  invoice({ invoiceNumber: 'INV-2026-0105', status: 'DRAFT', hospital: 'Chris Hani Baragwanath Hospital' }),
  invoice({ invoiceNumber: 'INV-2026-0102', status: 'PAID', hospital: 'Tygerberg Hospital' }),
  invoice({ invoiceNumber: 'INV-2026-0104', status: 'CANCELLED', hospital: 'Steve Biko Academic Hospital' }),
]
const ALL_INVOICE_NUMBERS = INVOICES.map((inv) => inv.invoiceNumber)

// Renders the screen with these invoices as the loaded list
function renderScreen(invoices = INVOICES) {
  mockQuery.current = { data: { invoices }, isPending: false, error: null }
  return renderWithProviders(<InvoicesScreen navigation={createNavigation()} />)
}

// The invoice numbers on the cards, top to bottom
function shownInvoiceNumbers() {
  return screen.queryAllByText(/^INV-/).map((text) => text.props.children)
}

// The value shown just above each summary card's label
function summaryValues() {
  const lines = screen.queryAllByText(/./).map((text) => [text.props.children].flat().join(''))
  return ['Total Invoices', 'Paid Invoices', 'Outstanding'].map((label) => lines[lines.indexOf(label) - 1])
}

describe('InvoicesScreen', () => {
  describe('search', () => {
    it('finds an invoice by its number, in full or in part, in any case and ignoring spaces around the search', async () => {
      const user = userEvent.setup()
      renderScreen()
      const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)

      await user.type(search, 'INV-2026-0105')
      expect(shownInvoiceNumbers()).toEqual(['INV-2026-0105'])

      await user.clear(search)
      await user.type(search, '0105')
      expect(shownInvoiceNumbers()).toEqual(['INV-2026-0105'])

      await user.clear(search)
      await user.type(search, 'inv-2026-0105')
      expect(shownInvoiceNumbers()).toEqual(['INV-2026-0105'])

      await user.clear(search)
      await user.type(search, '  INV-2026-0105  ')
      expect(shownInvoiceNumbers()).toEqual(['INV-2026-0105'])

      // Spaces alone are no search, so every invoice shows in its original order
      await user.clear(search)
      await user.type(search, '   ')
      expect(shownInvoiceNumbers()).toEqual(ALL_INVOICE_NUMBERS)
    })

    it('finds invoices by part of the hospital name, in any case', async () => {
      const user = userEvent.setup()
      renderScreen()
      const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)

      await user.type(search, 'groote')
      expect(shownInvoiceNumbers()).toEqual(['INV-2026-0101'])

      await user.clear(search)
      await user.type(search, 'TYGERBERG')
      expect(shownInvoiceNumbers()).toEqual(['INV-2026-0103', 'INV-2026-0106', 'INV-2026-0102'])
    })
  })

  describe('status filter', () => {
    it('offers All Status and the five real invoice statuses', async () => {
      const user = userEvent.setup()
      renderScreen()

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))

      // The options are the only buttons without their own label
      const options = screen.getAllByRole('button').filter((button) => !button.props.accessibilityLabel)
      expect(options.map((option) => within(option).getByText(/\w/).props.children)).toEqual([
        'All Status',
        'Draft',
        'Pending',
        'Paid',
        'Overdue',
        'Cancelled',
      ])
    })

    it.each([
      ['Draft', ['INV-2026-0105']],
      ['Pending', ['INV-2026-0103']],
      ['Paid', ['INV-2026-0101', 'INV-2026-0102']],
      ['Overdue', ['INV-2026-0106']],
      ['Cancelled', ['INV-2026-0104']],
    ])('shows only %s invoices, in their original order', async (status, invoiceNumbers) => {
      const user = userEvent.setup()
      renderScreen()

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))
      await user.press(screen.getByRole('button', { name: status }))

      expect(shownInvoiceNumbers()).toEqual(invoiceNumbers)
      within(screen.getByRole('button', { name: 'Filter by status' })).getByText(status)
    })

    it('brings back every invoice in its original order with All Status', async () => {
      const user = userEvent.setup()
      renderScreen()
      within(screen.getByRole('button', { name: 'Filter by status' })).getByText('All Status')

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))
      await user.press(screen.getByRole('button', { name: 'Paid' }))
      expect(shownInvoiceNumbers()).toEqual(['INV-2026-0101', 'INV-2026-0102'])

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))
      await user.press(screen.getByRole('button', { name: 'All Status' }))
      expect(shownInvoiceNumbers()).toEqual(ALL_INVOICE_NUMBERS)
      within(screen.getByRole('button', { name: 'Filter by status' })).getByText('All Status')
    })
  })

  it('only shows invoices matching both the search and the status', async () => {
    const user = userEvent.setup()
    renderScreen()

    await user.type(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), 'tygerberg')
    expect(shownInvoiceNumbers()).toEqual(['INV-2026-0103', 'INV-2026-0106', 'INV-2026-0102'])

    // Paid alone would also show the Groote Schuur invoice
    await user.press(screen.getByRole('button', { name: 'Filter by status' }))
    await user.press(screen.getByRole('button', { name: 'Paid' }))
    expect(shownInvoiceNumbers()).toEqual(['INV-2026-0102'])
  })

  it('keeps the status when the search changes, and the search when the status changes', async () => {
    const user = userEvent.setup()
    renderScreen()
    const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)

    await user.press(screen.getByRole('button', { name: 'Filter by status' }))
    await user.press(screen.getByRole('button', { name: 'Paid' }))
    expect(shownInvoiceNumbers()).toEqual(['INV-2026-0101', 'INV-2026-0102'])

    await user.type(search, 'tygerberg')
    expect(shownInvoiceNumbers()).toEqual(['INV-2026-0102'])
    within(screen.getByRole('button', { name: 'Filter by status' })).getByText('Paid')

    await user.press(screen.getByRole('button', { name: 'Filter by status' }))
    await user.press(screen.getByRole('button', { name: 'Pending' }))
    expect(shownInvoiceNumbers()).toEqual(['INV-2026-0103'])
    expect(search.props.value).toBe('tygerberg')
  })

  // Only covers invoices existing but none matching, as the empty, loading and error states are a separate review
  it('says no invoices were found when invoices exist but none match the search and status', async () => {
    const user = userEvent.setup()
    renderScreen()
    const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)
    expect(screen.queryByText(NO_MATCH)).toBeNull()

    await user.type(search, 'zzz')
    expect(shownInvoiceNumbers()).toEqual([])
    screen.getByText(NO_MATCH)

    await user.clear(search)
    await user.type(search, 'tygerberg')
    expect(shownInvoiceNumbers()).toEqual(['INV-2026-0103', 'INV-2026-0106', 'INV-2026-0102'])
    expect(screen.queryByText(NO_MATCH)).toBeNull()

    await user.press(screen.getByRole('button', { name: 'Filter by status' }))
    await user.press(screen.getByRole('button', { name: 'Cancelled' }))
    expect(shownInvoiceNumbers()).toEqual([])
    screen.getByText(NO_MATCH)

    await user.press(screen.getByRole('button', { name: 'Filter by status' }))
    await user.press(screen.getByRole('button', { name: 'Pending' }))
    expect(shownInvoiceNumbers()).toEqual(['INV-2026-0103'])
    expect(screen.queryByText(NO_MATCH)).toBeNull()
  })

  // Only checks the values stay the same, not what they should be (the summary cards are a separate review)
  it('keeps the Total Invoices, Paid Invoices and Outstanding values for every invoice while the search and status narrow the cards', async () => {
    const user = userEvent.setup()
    renderScreen()
    const before = summaryValues()
    expect(before).not.toContain(undefined)

    await user.type(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), 'tygerberg')
    await user.press(screen.getByRole('button', { name: 'Filter by status' }))
    await user.press(screen.getByRole('button', { name: 'Paid' }))

    expect(shownInvoiceNumbers()).toEqual(['INV-2026-0102'])
    expect(summaryValues()).toEqual(before)
  })
})
// Managers look at invoices, while admins and sales reps also create them 
describe('InvoicesScreen by role', () => {
  it.each([
    ['ADMIN', true],
    ['SALES_REP', true],
    ['MANAGER', false],
  ])('offers a %s Add New Invoice: %s', (role, offered) => {
    mockQuery.current = { data: { invoices: INVOICES }, isPending: false, error: null }
    renderWithProviders(<InvoicesScreen navigation={createNavigation()} />, { role })

    expect(screen.queryByText('Add New Invoice') !== null).toBe(offered)
  })
})
/*
Callstack. n.d. Queries. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api/queries [Accessed 2 October 2026].
Jest. 2026. Mock Functions. [Online]. Available at: https://jestjs.io/docs/mock-function-api [Accessed 2 October 2026].
*/