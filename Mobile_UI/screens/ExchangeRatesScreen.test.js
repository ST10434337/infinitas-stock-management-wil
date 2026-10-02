import { screen, userEvent } from '@testing-library/react-native'
import ExchangeRatesScreen from './ExchangeRatesScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

// Only the two API calls are replaced, so the screen still shows the real list of tracked currencies
jest.mock('../src/exchange/exchangeApi', () => {
  // One day's rates for a currency, shaped like the currency API's response
  const ratesFor = (from) => ({ data: { date: '2026-09-23', [from]: { zar: 18.5 } } })
  return {
    ...jest.requireActual('../src/exchange/exchangeApi'),
    getLatestExchangeRate: jest.fn(async (from) => ratesFor(from)),
    getDatedExchangeRate: jest.fn(async (_date, from) => ratesFor(from)),
  }
})

const SEARCH_PLACEHOLDER = 'Search currency...'
const NO_MATCH = 'No currencies match your search.'

// The six currencies exchangeApi tracks, in its order
const ALL_CODES = ['USD', 'EUR', 'GBP', 'CNY', 'JPY', 'CHF']

// Renders the screen and waits for every currency's card to load
async function renderScreen() {
  renderWithProviders(<ExchangeRatesScreen navigation={createNavigation()} />)
  await screen.findByText('CHF')
}

// The currency codes on the cards, top to bottom
function shownCodes() {
  return screen.queryAllByText(/^[A-Z]{3}$/).map((text) => text.props.children)
}

// The Tracked Currencies count, the only text on the screen that is just a number
function trackedCount() {
  return [screen.getByText(/^\d+$/).props.children].flat().join('')
}

describe('ExchangeRatesScreen search', () => {
  it('finds a currency by its code, in full or in part, in any case', async () => {
    const user = userEvent.setup()
    await renderScreen()
    const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)

    await user.type(search, 'USD')
    expect(shownCodes()).toEqual(['USD'])

    await user.clear(search)
    await user.type(search, 'jp')
    expect(shownCodes()).toEqual(['JPY'])
  })

  it('finds currencies by their name, in full or in part, in any case, keeping their order', async () => {
    const user = userEvent.setup()
    await renderScreen()
    const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)

    await user.type(search, 'Swiss Franc')
    expect(shownCodes()).toEqual(['CHF'])

    await user.clear(search)
    await user.type(search, 'yuan')
    expect(shownCodes()).toEqual(['CNY'])

    // Chinese Yuan, Japanese Yen and Swiss Franc all have "an" in their names
    await user.clear(search)
    await user.type(search, 'an')
    expect(shownCodes()).toEqual(['CNY', 'JPY', 'CHF'])
  })

  it('ignores spaces around the search, and shows every currency for spaces alone or a cleared search', async () => {
    const user = userEvent.setup()
    await renderScreen()
    const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)

    await user.type(search, '  usd  ')
    expect(shownCodes()).toEqual(['USD'])

    await user.clear(search)
    await user.type(search, '   ')
    expect(shownCodes()).toEqual(ALL_CODES)

    await user.clear(search)
    expect(shownCodes()).toEqual(ALL_CODES)
  })

  it('says no currencies match when the search finds nothing, until the search is cleared', async () => {
    const user = userEvent.setup()
    await renderScreen()
    const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)
    expect(screen.queryByText(NO_MATCH)).toBeNull()

    await user.type(search, 'xyz')
    expect(shownCodes()).toEqual([])
    screen.getByText(NO_MATCH)

    await user.clear(search)
    expect(shownCodes()).toEqual(ALL_CODES)
    expect(screen.queryByText(NO_MATCH)).toBeNull()
  })

  it('keeps the Tracked Currencies count for every currency while the search narrows the cards', async () => {
    const user = userEvent.setup()
    await renderScreen()
    const search = screen.getByPlaceholderText(SEARCH_PLACEHOLDER)
    const before = trackedCount()

    await user.type(search, 'usd')
    expect(trackedCount()).toBe(before)

    await user.clear(search)
    await user.type(search, 'xyz')
    expect(trackedCount()).toBe(before)
  })
})
