import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Routes, Route } from 'react-router'
import { renderWithProviders } from '../../../test/utils'
import ViewQuotation from './ViewQuotation'

const ID = '5b7d9e1a-3c4f-4a6b-8d8e-0f2b4d6e8a15'
const QUOTE = {
  id: ID, quoteNumber: 'QUO-2026-0042', status: 'SENT', subtotal: 100, tax: 15, total: 120,
  createdAt: '2026-10-27T08:00:00Z', updatedAt: '2026-10-27T08:00:00Z',
  hospital: { id: 'hospital', name: 'Test Hospital' }, createdBy: { id: 'admin', firstName: 'Ada', lastName: 'Admin' },
  items: [{ product: { id: 'product', name: 'Test Dressing', sku: 'TEST-001', nappiCode: '999999901' }, quantity: 2, unitPrice: 50 }],
}
const state = vi.hoisted(() => ({ quote: null as unknown, isLoading: false, error: null as Error | null }))
const mocks = vi.hoisted(() => ({ detail: vi.fn(), list: vi.fn(), update: vi.fn(), refetch: vi.fn(), download: vi.fn() }))
vi.mock('@dataconnect/generated/react', () => ({
  useGetQuoteById: () => ({ data: { quote: state.quote }, isLoading: state.isLoading, error: state.error, refetch: mocks.refetch }),
  useUpdateQuote: () => ({ mutateAsync: mocks.update }),
}))
vi.mock('@dataconnect/generated', async importOriginal => ({
  ...(await importOriginal<typeof import('@dataconnect/generated')>()), getQuoteById: mocks.detail, listQuotes: mocks.list,
}))
vi.mock('../../quotations/downloadQuotationPdf', () => ({ downloadQuotationPdf: mocks.download }))

function renderPage(role = 'ADMIN') {
  return renderWithProviders(<Routes>
    <Route path="/quotations/:id" element={<ViewQuotation />} />
    <Route path="/quotations" element={<p>Quotations list</p>} />
  </Routes>, { initialEntries: [`/quotations/${ID}`], role })
}
beforeEach(() => {
  state.quote = structuredClone(QUOTE); state.isLoading = false; state.error = null
  mocks.detail.mockReset().mockResolvedValue({ data: { quote: { ...QUOTE, status: 'ACCEPTED' } } })
  mocks.list.mockReset().mockResolvedValue({ data: { quotes: [] } })
  mocks.update.mockReset().mockResolvedValue({ quote_update: { id: ID } })
  mocks.refetch.mockReset().mockResolvedValue({})
  mocks.download.mockReset().mockResolvedValue(undefined)
})
afterEach(() => vi.restoreAllMocks())

describe('View Quotation', () => {
  it('shows its saved number, summary, line prices, identifiers and stored totals', () => {
    renderPage()
    screen.getByRole('heading', { name: 'Quotation QUO-2026-0042' })
    screen.getByText('Test Hospital'); screen.getByText('Sent'); screen.getByText('Ada Admin'); screen.getByText('27/10/2026')
    const row = screen.getByText('Test Dressing').closest('tr')!
    expect(within(row).getByText('SKU: TEST-001')).toBeInTheDocument()
    expect(within(row).getByText('NAPPI code: 999999901')).toBeInTheDocument()
    expect(within(row).getByText('2')).toBeInTheDocument()
    expect(within(row).getByText('R 50,00')).toBeInTheDocument()
    expect(within(row).getByText('R 100,00')).toBeInTheDocument()
    expect(screen.getByText('Subtotal').nextElementSibling).toHaveTextContent('R 100,00')
    expect(screen.getByText('VAT amount').nextElementSibling).toHaveTextContent('R 15,00')
    expect(screen.getByText('Total').nextElementSibling).toHaveTextContent('R 120,00')
    expect(screen.queryByText(/Serial number|Expiry date|Lot Number|Batch Number/)).toBeNull()
  })
  it('keeps older references and reports genuinely missing line items', () => {
    state.quote = { ...QUOTE, quoteNumber: null, items: [] }
    renderPage()
    screen.getByRole('heading', { name: 'Quotation Quote 5b7d9e1a' })
    screen.getByText('No line items recorded.')
  })
  it('lets managers download and return to the list without editing', async () => {
    const user = userEvent.setup()
    renderPage('MANAGER')
    expect(screen.queryByRole('button', { name: 'Edit Status' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Download PDF' }))
    expect(mocks.download).toHaveBeenCalledExactlyOnceWith(ID)
    await user.click(screen.getByRole('link', { name: 'Back to Quotations' }))
    screen.getByText('Quotations list')
  })
  it.each(['ADMIN', 'SALES_REP'])('lets %s edit status and refresh both detail and list caches', async role => {
    const user = userEvent.setup()
    const { queryClient } = renderPage(role)
    queryClient.setQueryData(['GetQuoteById', { id: ID }, 'user'], { quote: QUOTE })
    queryClient.setQueryData(['ListQuotes', null], { quotes: [QUOTE] })
    await user.click(screen.getByRole('button', { name: 'Edit Status' }))
    expect(within(screen.getByLabelText('Status')).getAllByRole('option').map(option => option.textContent)).toEqual(['Draft', 'Sent', 'Accepted', 'Rejected'])
    await user.selectOptions(screen.getByLabelText('Status'), 'ACCEPTED')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    await waitFor(() => expect(mocks.list).toHaveBeenCalledOnce())
    expect(mocks.update).toHaveBeenCalledExactlyOnceWith({ id: ID, status: 'ACCEPTED' })
    expect(mocks.detail).toHaveBeenCalledExactlyOnceWith({ id: ID }, { fetchPolicy: 'SERVER_ONLY' })
    expect(queryClient.getQueryData(['GetQuoteById', { id: ID }, 'user'])).toEqual({ quote: { ...QUOTE, status: 'ACCEPTED' } })
    expect(queryClient.getQueryData(['ListQuotes', null])).toEqual({ quotes: [] })
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('retains the chosen status when saving fails', async () => {
    mocks.update.mockRejectedValueOnce(new Error('Private database error'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByRole('button', { name: 'Edit Status' }))
    await user.selectOptions(screen.getByLabelText('Status'), 'REJECTED')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not update the quote.')
    expect(screen.getByLabelText('Status')).toHaveValue('REJECTED')
    expect(mocks.detail).not.toHaveBeenCalled()
  })
  it('reports a failed refresh as saved and a failed download as a download error', async () => {
    mocks.detail.mockRejectedValueOnce(new Error('Offline'))
    mocks.download.mockRejectedValueOnce(new Error('PDF failed'))
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByRole('button', { name: 'Edit Status' }))
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Quotation saved, but the latest details could not be refreshed.')
    expect(screen.queryByRole('dialog')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Download PDF' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not download the quotation PDF.')
  })
  it.each(['loading', 'missing', 'error'])('handles a quotation that is %s', condition => {
    state.isLoading = condition === 'loading'; state.quote = null
    state.error = condition === 'error' ? new Error('Offline') : null
    renderPage()
    screen.getByText(condition === 'loading' ? 'Loading quotation...' : condition === 'missing' ? 'Quotation not found.' : 'Could not load the quotation. Please try again.')
    expect(screen.queryByRole('button', { name: 'Download PDF' })).toBeNull()
  })
})
