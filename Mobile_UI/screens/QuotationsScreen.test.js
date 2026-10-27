import { screen, userEvent, within } from '@testing-library/react-native' // (Callstack, n.d.)
import QuotationsScreen from './QuotationsScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

// What useListQuotes returns, set by renderScreen for each test
const mockQuery = { current: { data: undefined, isPending: false, error: null } }

// (Jest, 2026)
jest.mock('@dataconnect/generated/react', () => ({
  useListQuotes: () => mockQuery.current,
}))

const SEARCH_PLACEHOLDER = 'Search by quote number or hospital...'
const NO_MATCH = 'No quotations match your search criteria.'

// One quote as ListQuotes returns it, where only the id, status and hospital matter here
function quote({ id, status, hospital }) {
  return {
    id,
    status,
    subtotal: 200,
    tax: 30,
    total: 230,
    createdAt: '2026-09-20T08:00:00Z',
    updatedAt: '2026-09-21T08:00:00Z',
    hospital: { id: `hospital-${hospital}`, name: hospital },
    createdBy: { id: 'user-1', firstName: 'Anna', lastName: 'Smit' },
    items: [],
  }
}

// In the order ListQuotes returned them (not by id), with two sent, two accepted and three at Tygerberg
// Quotes have no number of their own, so the screen shows QT- and the first 8 characters of the id, which never overlap here
const QUOTES = [
  quote({ id: '7f3a91c2-0d1e-4f2a-8b3c-4d5e6f7a8b01', status: 'DRAFT', hospital: 'Tygerberg Hospital' }),
  quote({ id: '2b8e64d0-1e2f-4a3b-9c4d-5e6f7a8b9c02', status: 'SENT', hospital: 'Groote Schuur Hospital' }),
  quote({ id: '9c1d05e7-2f3a-4b4c-8d5e-6f7a8b9c0d03', status: 'ACCEPTED', hospital: 'Tygerberg Hospital' }),
  quote({ id: '4e6f28b3-3a4b-4c5d-9e6f-7a8b9c0d1e04', status: 'REJECTED', hospital: 'Steve Biko Academic Hospital' }),
  quote({ id: '5a0c73f9-4b5c-4d6e-8f7a-8b9c0d1e2f05', status: 'SENT', hospital: 'Tygerberg Hospital' }),
  quote({ id: '81d4b6a5-5c6d-4e7f-9a8b-9c0d1e2f3a06', status: 'ACCEPTED', hospital: 'Chris Hani Baragwanath Hospital' }),
]
const ALL_QUOTE_NUMBERS = ['QT-7F3A91C2', 'QT-2B8E64D0', 'QT-9C1D05E7', 'QT-4E6F28B3', 'QT-5A0C73F9', 'QT-81D4B6A5']

// Renders the screen with these quotes as the loaded list
function renderScreen(quotes = QUOTES) {
  mockQuery.current = { data: { quotes }, isPending: false, error: null }
  const navigation = createNavigation()
  return { navigation, ...renderWithProviders(<QuotationsScreen navigation={navigation} />) }
}

// The quote numbers on the cards, top to bottom
function shownQuoteNumbers() {
  return screen.queryAllByText(/^QT-/).map((text) => text.props.children)
}

// Active Quotations then Accepted, the only texts on the screen that are just a number
function summaryCounts() {
  return screen.getAllByText(/^\d+$/).map((count) => [count.props.children].flat().join(''))
}

describe('QuotationsScreen', () => {
  it('shows the saved quotation number when one exists', () => {
    renderScreen([{ ...QUOTES[0], quoteNumber: 'QUO-2026-0042' }])
    expect(screen.getByText('QUO-2026-0042')).toBeTruthy()
  })
  it('opens Quotation Details with the id of the quote whose View Quote was pressed', async () => {
    const user = userEvent.setup()
    const { navigation } = renderScreen()

    // The second card, so a list that always opened the first quote would be caught
    await user.press(screen.getAllByText('View Quote')[1])

    // Only the id, so Quotation Details reads the quote itself rather than the card's reshaped copy
    expect(navigation.navigate).toHaveBeenCalledWith('View Quotation', { quoteId: QUOTES[1].id })
  })

  describe('search', () => {
    it('finds a quote by its QT- number, in full or in part, in any case and ignoring spaces around the search', async () => {
      const user = userEvent.setup()
      renderScreen()
      const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)

      await user.type(search, 'QT-5A0C73F9')
      expect(shownQuoteNumbers()).toEqual(['QT-5A0C73F9'])

      await user.clear(search)
      await user.type(search, '73F9')
      expect(shownQuoteNumbers()).toEqual(['QT-5A0C73F9'])

      await user.clear(search)
      await user.type(search, '  qt-5a0c73f9  ')
      expect(shownQuoteNumbers()).toEqual(['QT-5A0C73F9'])

      // Spaces alone are no search, so every quote shows in its original order
      await user.clear(search)
      await user.type(search, '   ')
      expect(shownQuoteNumbers()).toEqual(ALL_QUOTE_NUMBERS)
    })

    it('finds quotes by part of the hospital name, in any case', async () => {
      const user = userEvent.setup()
      renderScreen()
      const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)

      await user.type(search, 'groote')
      expect(shownQuoteNumbers()).toEqual(['QT-2B8E64D0'])

      await user.clear(search)
      await user.type(search, 'TYGERBERG')
      expect(shownQuoteNumbers()).toEqual(['QT-7F3A91C2', 'QT-9C1D05E7', 'QT-5A0C73F9'])
    })
  })

  describe('status filter', () => {
    it('offers All Status and the four real quote statuses', async () => {
      const user = userEvent.setup()
      renderScreen()

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))

      // The options are the only buttons without their own label
      const options = screen.getAllByRole('button').filter((button) => !button.props.accessibilityLabel)
      expect(options.map((option) => within(option).getByText(/\w/).props.children)).toEqual([
        'All Status',
        'Draft',
        'Sent',
        'Accepted',
        'Rejected',
      ])
    })

    it.each([
      ['Draft', ['QT-7F3A91C2']],
      ['Sent', ['QT-2B8E64D0', 'QT-5A0C73F9']],
      ['Accepted', ['QT-9C1D05E7', 'QT-81D4B6A5']],
      ['Rejected', ['QT-4E6F28B3']],
    ])('shows only %s quotes, in their original order', async (status, quoteNumbers) => {
      const user = userEvent.setup()
      renderScreen()

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))
      await user.press(screen.getByRole('button', { name: status }))

      expect(shownQuoteNumbers()).toEqual(quoteNumbers)
      within(screen.getByRole('button', { name: 'Filter by status' })).getByText(status)
    })

    it('brings back every quote in its original order with All Status', async () => {
      const user = userEvent.setup()
      renderScreen()
      within(screen.getByRole('button', { name: 'Filter by status' })).getByText('All Status')

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))
      await user.press(screen.getByRole('button', { name: 'Accepted' }))
      expect(shownQuoteNumbers()).toEqual(['QT-9C1D05E7', 'QT-81D4B6A5'])

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))
      await user.press(screen.getByRole('button', { name: 'All Status' }))
      expect(shownQuoteNumbers()).toEqual(ALL_QUOTE_NUMBERS)
      within(screen.getByRole('button', { name: 'Filter by status' })).getByText('All Status')
    })
  })

  it('only shows quotes matching both the search and the status', async () => {
    const user = userEvent.setup()
    renderScreen()

    await user.type(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), 'tygerberg')
    expect(shownQuoteNumbers()).toEqual(['QT-7F3A91C2', 'QT-9C1D05E7', 'QT-5A0C73F9'])

    // Sent alone would also show the Groote Schuur quote
    await user.press(screen.getByRole('button', { name: 'Filter by status' }))
    await user.press(screen.getByRole('button', { name: 'Sent' }))
    expect(shownQuoteNumbers()).toEqual(['QT-5A0C73F9'])
  })

  it('keeps the status when the search changes, and the search when the status changes', async () => {
    const user = userEvent.setup()
    renderScreen()
    const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)

    await user.press(screen.getByRole('button', { name: 'Filter by status' }))
    await user.press(screen.getByRole('button', { name: 'Accepted' }))
    expect(shownQuoteNumbers()).toEqual(['QT-9C1D05E7', 'QT-81D4B6A5'])

    await user.type(search, 'tygerberg')
    expect(shownQuoteNumbers()).toEqual(['QT-9C1D05E7'])
    within(screen.getByRole('button', { name: 'Filter by status' })).getByText('Accepted')

    await user.press(screen.getByRole('button', { name: 'Filter by status' }))
    await user.press(screen.getByRole('button', { name: 'Draft' }))
    expect(shownQuoteNumbers()).toEqual(['QT-7F3A91C2'])
    expect(search.props.value).toBe('tygerberg')
  })

  describe('no results', () => {
    it('says nothing matches only while quotes exist but none match the search and status', async () => {
      const user = userEvent.setup()
      renderScreen()
      const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)
      expect(screen.queryByText(NO_MATCH)).toBeNull()

      await user.type(search, 'zzz')
      expect(shownQuoteNumbers()).toEqual([])
      screen.getByText(NO_MATCH)

      await user.clear(search)
      await user.type(search, 'tygerberg')
      expect(shownQuoteNumbers()).toEqual(['QT-7F3A91C2', 'QT-9C1D05E7', 'QT-5A0C73F9'])
      expect(screen.queryByText(NO_MATCH)).toBeNull()

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))
      await user.press(screen.getByRole('button', { name: 'Rejected' }))
      expect(shownQuoteNumbers()).toEqual([])
      screen.getByText(NO_MATCH)

      await user.press(screen.getByRole('button', { name: 'Filter by status' }))
      await user.press(screen.getByRole('button', { name: 'Sent' }))
      expect(shownQuoteNumbers()).toEqual(['QT-5A0C73F9'])
      expect(screen.queryByText(NO_MATCH)).toBeNull()
    })

    // What an empty list should show is a separate review, this only keeps the no-match message out of it
    it("doesn't say nothing matches when there are no quotes at all", () => {
      renderScreen([])

      expect(screen.queryByText(NO_MATCH)).toBeNull()
    })
  })

  // Only checks the counts stay the same, not what they should be (the summary cards are a separate review)
  it('keeps the Active Quotations and Accepted counts for every quote while the search and status narrow the cards', async () => {
    const user = userEvent.setup()
    renderScreen()
    const before = summaryCounts()
    expect(before).toHaveLength(2)

    await user.type(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), 'tygerberg')
    await user.press(screen.getByRole('button', { name: 'Filter by status' }))
    await user.press(screen.getByRole('button', { name: 'Sent' }))

    expect(shownQuoteNumbers()).toEqual(['QT-5A0C73F9'])
    expect(summaryCounts()).toEqual(before)
  })
})
// Managers look at quotations, while admins and sales reps also create them 
describe('QuotationsScreen by role', () => {
  it.each([
    ['ADMIN', true],
    ['SALES_REP', true],
    ['MANAGER', false],
  ])('offers a %s Add New Quote: %s', (role, offered) => {
    mockQuery.current = { data: { quotes: QUOTES }, isPending: false, error: null }
    renderWithProviders(<QuotationsScreen navigation={createNavigation()} />, { role })

    expect(screen.queryByText('Add New Quote') !== null).toBe(offered)
  })
})
/*
Callstack. n.d. Queries. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api/queries [Accessed 2 October 2026].
Callstack. n.d. render function. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api/render [Accessed 2 October 2026].
Jest. 2026. Mock Functions. [Online]. Available at: https://jestjs.io/docs/mock-function-api [Accessed 2 October 2026].
*/
