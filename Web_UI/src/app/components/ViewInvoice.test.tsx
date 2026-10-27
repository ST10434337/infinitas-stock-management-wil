import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Routes, Route } from 'react-router'
import { renderWithProviders } from '../../../test/utils'
import ViewInvoice from './ViewInvoice'

const ID = '6f8b0d2e-4a5c-4e7f-9b9d-1f3b5d7e9a26'
const INVOICE = {
  id: ID, invoiceNumber: 'INV-2026-0042', status: 'PENDING',
  subtotal: 100, tax: 15, total: 115, createdAt: '2026-10-27T08:00:00Z', dueDate: '2026-12-31',
  hospital: { id: 'hospital', name: 'Tygerberg Hospital' }, order: null,
  createdBy: { id: 'user', firstName: 'Ada', lastName: 'Admin' },
  items: [{ product: { id: 'product', name: 'Sterile Dressing', sku: 'DRESS-01', nappiCode: '704522001' }, quantity: 2, unitPrice: 50 }],
}
const state = vi.hoisted(() => ({ invoice: null as unknown, isLoading: false, error: null as Error | null }))
const mocks = vi.hoisted(() => ({ update: vi.fn(), detail: vi.fn(), list: vi.fn(), refetch: vi.fn(), download: vi.fn() }))

vi.mock('@dataconnect/generated/react', () => ({
  useGetInvoiceById: () => ({ data: { invoice: state.invoice }, isLoading: state.isLoading, error: state.error, refetch: mocks.refetch }),
  useUpdateInvoice: () => ({ mutateAsync: mocks.update }),
}))
vi.mock('@dataconnect/generated', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@dataconnect/generated')>()),
  getInvoiceById: mocks.detail, listInvoices: mocks.list,
}))
vi.mock('../../invoices/downloadInvoicePdf', () => ({ downloadInvoicePdf: mocks.download }))

function renderPage(role = 'ADMIN') {
  return renderWithProviders(<Routes>
    <Route path="/invoices/:id" element={<ViewInvoice />} />
    <Route path="/invoices" element={<p>Invoices list</p>} />
  </Routes>, { initialEntries: [`/invoices/${ID}`], role })
}

beforeEach(() => {
  state.invoice = structuredClone(INVOICE)
  state.isLoading = false
  state.error = null
  mocks.update.mockReset().mockResolvedValue({ invoice_update: { id: ID } })
  mocks.detail.mockReset().mockResolvedValue({ data: { invoice: { ...INVOICE, status: 'PAID' } } })
  mocks.list.mockReset().mockResolvedValue({ data: { invoices: [] } })
  mocks.refetch.mockReset().mockResolvedValue({})
  mocks.download.mockReset().mockResolvedValue(undefined)
})
afterEach(() => vi.restoreAllMocks())

describe('View Invoice', () => {
  it('shows saved amounts, dates and NAPPI, with unrecorded stock details when no order is linked', () => {
    state.invoice = { ...INVOICE, total: 120 } // Authoritative saved total, not recalculated from the lines.
    renderPage()
    screen.getByRole('heading', { name: 'Invoice INV-2026-0042' })
    screen.getByText('Tygerberg Hospital')
    screen.getByText('31/12/2026')
    screen.getByText('Sterile Dressing')
    screen.getByText('704522001')
    expect(screen.getByText('Order number').nextElementSibling).toHaveTextContent('')
    expect(screen.getByText('Authoritative total').nextElementSibling).toHaveTextContent('R 120,00')
    for (const label of ['Serial number:', 'Expiry date:']) {
      expect(screen.getByText(label).nextElementSibling).toHaveTextContent('Not recorded')
    }
    expect(screen.queryByText('Batch Number:')).toBeNull()
    expect(screen.queryByText('Lot Number:')).toBeNull()
    expect(screen.getByText('Subtotal').nextElementSibling).toHaveTextContent('R 100,00')
  })

  it('shows the matching product stock from the linked order instead of placeholders', () => {
    state.invoice = { ...INVOICE, order: { id: 'order', orderNumber: 'ORD-42', items: [
      { quantity: 2, batch: { id: 'stock', product: { id: 'product' }, serialNumber: ' SN-001 ', lotNumber: 'LOT-001', expiryDate: '2028-10-31' } },
      { quantity: 1, batch: { id: 'other-stock', product: { id: 'other-product' }, serialNumber: 'WRONG-SERIAL', lotNumber: 'WRONG-LOT', expiryDate: '2029-01-01' } },
    ] } }
    renderPage()
    screen.getByText('ORD-42')
    expect(screen.getByText('Serial number:').nextElementSibling).toHaveTextContent('SN-001')
    expect(screen.queryByText('Lot Number:')).toBeNull()
    expect(screen.queryByText('LOT-001')).toBeNull()
    expect(screen.getByText('Expiry date:').nextElementSibling).toHaveTextContent('31/10/2028')
    expect(screen.queryByText('Not recorded')).toBeNull()
    expect(screen.queryByText('WRONG-SERIAL')).toBeNull()
    expect(screen.queryByText('Batch Number:')).toBeNull()
  })

  it('uses Not recorded only for missing fields and keeps recorded values on each order stock line', () => {
    state.invoice = { ...INVOICE, items: [{ ...INVOICE.items[0], product: { ...INVOICE.items[0].product, nappiCode: ' ' } }], order: {
      id: 'order', orderNumber: 'ORD-42', items: [
        { quantity: 1, batch: { id: 'stock-1', product: { id: 'product' }, serialNumber: null, lotNumber: 'LOT-001', expiryDate: '' } },
        { quantity: 1, batch: { id: 'stock-2', product: { id: 'product' }, serialNumber: 'SN-002', lotNumber: '   ', expiryDate: '2028-12-31' } },
      ],
    } }
    renderPage()
    const first = screen.getByText('Linked order stock 1 (QTY: 1)').parentElement!
    const second = screen.getByText('Linked order stock 2 (QTY: 1)').parentElement!
    expect(within(first).getByText('Serial number:').nextElementSibling).toHaveTextContent('Not recorded')
    expect(within(first).getByText('Expiry date:').nextElementSibling).toHaveTextContent('Not recorded')
    expect(within(second).getByText('Serial number:').nextElementSibling).toHaveTextContent('SN-002')
    expect(within(second).getByText('Expiry date:').nextElementSibling).toHaveTextContent('31/12/2028')
    expect(screen.getByText('NAPPI code:').nextElementSibling).toHaveTextContent('Not recorded')
  })

  it('does not use another product stock when an order has no matching line', () => {
    state.invoice = { ...INVOICE, order: { id: 'order', orderNumber: 'ORD-42', items: [
      { quantity: 2, batch: { id: 'stock', product: { id: 'other-product' }, serialNumber: 'WRONG', lotNumber: 'WRONG', expiryDate: '2028-10-31' } },
    ] } }
    renderPage()
    expect(screen.getAllByText('Not recorded')).toHaveLength(2)
    expect(screen.queryByText('WRONG')).toBeNull()
  })

  it.each(['ADMIN', 'SALES_REP'])('allows %s to save the status and calendar due date and refresh both queries', async (role) => {
    const user = userEvent.setup()
    const { queryClient } = renderPage(role)
    queryClient.setQueryData(['ListInvoices', null], { invoices: [INVOICE] })
    await user.click(screen.getByRole('button', { name: 'Edit Invoice' }))
    expect(within(screen.getByLabelText('Status')).getAllByRole('option').map(option => option.textContent)).toEqual(['DRAFT', 'PENDING', 'PAID', 'OVERDUE', 'CANCELLED'])
    await user.selectOptions(screen.getByLabelText('Status'), 'PAID')
    fireEvent.change(screen.getByLabelText('Due Date'), { target: { value: '2026-12-29' } })
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    await waitFor(() => expect(mocks.list).toHaveBeenCalledOnce())
    expect(mocks.update).toHaveBeenCalledExactlyOnceWith({ id: ID, status: 'PAID', dueDate: '2026-12-29' })
    expect(mocks.detail).toHaveBeenCalledExactlyOnceWith({ id: ID }, { fetchPolicy: 'SERVER_ONLY' })
    expect(mocks.refetch).toHaveBeenCalledOnce()
    expect(queryClient.getQueryData(['ListInvoices', null])).toEqual({ invoices: [] })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('can clear an optional due date instead of replacing it with the invoice date', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByRole('button', { name: 'Edit Invoice' }))
    fireEvent.change(screen.getByLabelText('Due Date'), { target: { value: '' } })
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    await waitFor(() => expect(mocks.update).toHaveBeenCalledExactlyOnceWith({ id: ID, status: 'PENDING', dueDate: null }))
  })

  it('allows a manager to download and return to the list, with no edit action', async () => {
    const user = userEvent.setup()
    renderPage('MANAGER')
    expect(screen.queryByRole('button', { name: 'Edit Invoice' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Download PDF' }))
    expect(mocks.download).toHaveBeenCalledExactlyOnceWith(ID)
    await user.click(screen.getByRole('link', { name: 'Back to Invoices' }))
    screen.getByText('Invoices list')
  })

  it('keeps the edit form open when saving fails', async () => {
    mocks.update.mockRejectedValueOnce(new Error('Offline'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByRole('button', { name: 'Edit Invoice' }))
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save the invoice.')
    screen.getByRole('dialog')
    expect(mocks.detail).not.toHaveBeenCalled()
  })

  it('reports a failed download without changing the invoice', async () => {
    mocks.download.mockRejectedValueOnce(new Error('PDF failed'))
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByRole('button', { name: 'Download PDF' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not download the invoice PDF.')
    expect(mocks.update).not.toHaveBeenCalled()
  })

  it.each(['loading', 'missing', 'error'])('handles an invoice that is %s', (condition) => {
    state.isLoading = condition === 'loading'
    state.invoice = null
    state.error = condition === 'error' ? new Error('Offline') : null
    renderPage()
    screen.getByText(condition === 'loading' ? 'Loading invoice...' : condition === 'missing' ? 'Invoice not found.' : 'Could not load the invoice. Please try again.')
    expect(screen.queryByRole('button', { name: 'Download PDF' })).toBeNull()
  })
})
