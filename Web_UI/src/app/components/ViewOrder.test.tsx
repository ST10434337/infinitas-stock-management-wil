import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest'
import { fireEvent, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Routes, Route } from 'react-router'
import { renderWithProviders } from '../../../test/utils'
import ViewOrder from './ViewOrder'

const ID = '1b3d5f7a-9c0e-4a2b-8d4f-6b8d0f2a4c51'
const ORDER = {
  id: ID, orderNumber: 'ORD-2026-0042', status: 'PENDING', createdAt: '2026-10-27T08:00:00Z', deliveryDate: '2026-11-30',
  subtotal: 100, tax: 15, total: 120, notes: 'Deliver to ward 3', salesRep: 'Old Rep Name',
  hospital: { id: 'hospital', name: 'Test Hospital' }, createdBy: { id: 'admin', firstName: 'Ada', lastName: 'Admin' },
  salesRepUser: { id: 'rep-1', firstName: 'Anna', lastName: 'Rep' },
  items: [{ quantity: 2, unitPrice: 50, batch: { id: 'batch-1', serialNumber: 'SN-001', expiryDate: '2028-10-31',
    product: { id: 'product', name: 'Test Dressing', sku: 'TEST-001', nappiCode: '999999901' } } }],
}
const state = vi.hoisted(() => ({ order: null as unknown, isLoading: false, error: null as Error | null }))
const mocks = vi.hoisted(() => ({ detail: vi.fn(), list: vi.fn(), update: vi.fn(), refetch: vi.fn(), reps: vi.fn() }))
vi.mock('@dataconnect/generated/react', () => ({
  useGetOrderById: () => ({ data: { order: state.order }, isLoading: state.isLoading, error: state.error, refetch: mocks.refetch }),
  useListSalesReps: () => mocks.reps(), useUpdateOrderDetails: () => ({ mutateAsync: mocks.update }),
}))
vi.mock('@dataconnect/generated', async importOriginal => ({
  ...(await importOriginal<typeof import('@dataconnect/generated')>()), getOrderById: mocks.detail, listOrders: mocks.list,
}))
function renderPage(role = 'ADMIN') {
  return renderWithProviders(<Routes>
    <Route path="/orders/:id" element={<ViewOrder />} />
    <Route path="/orders" element={<p>Orders list</p>} />
  </Routes>, { initialEntries: [`/orders/${ID}`], role })
}
beforeEach(() => {
  state.order = structuredClone(ORDER); state.isLoading = false; state.error = null
  mocks.detail.mockReset().mockResolvedValue({ data: { order: { ...ORDER, status: 'CONFIRMED' } } })
  mocks.list.mockReset().mockResolvedValue({ data: { orders: [] } })
  mocks.update.mockReset().mockResolvedValue({ order_update: { id: ID } })
  mocks.refetch.mockReset().mockResolvedValue({})
  mocks.reps.mockReset().mockReturnValue({ data: { users: [
    { id: 'rep-1', firstName: 'Anna', lastName: 'Rep', active: true },
    { id: 'rep-2', firstName: 'Sam', lastName: 'Sales', active: true },
  ] } })
})
afterEach(() => vi.restoreAllMocks())

describe('View Order', () => {
  it('shows the saved summary, product identifiers, serial, expiry, prices, notes and authoritative totals', () => {
    renderPage()
    screen.getByRole('heading', { name: 'Order ORD-2026-0042' })
    screen.getByText('Test Hospital'); screen.getByText('Pending'); screen.getByText('Anna Rep'); screen.getByText('Ada Admin')
    screen.getByText('27/10/2026'); screen.getByText('30/11/2026'); screen.getByText('Deliver to ward 3')
    screen.getByText('Test Dressing'); screen.getByText('TEST-001'); screen.getByText('999999901'); screen.getByText('SN-001'); screen.getByText('31/10/2028')
    const row = screen.getByText('Test Dressing').closest('tr')!
    expect(within(row).getByText('2')).toBeInTheDocument()
    expect(within(row).getByText('R 50,00')).toBeInTheDocument()
    expect(within(row).getByText('R 100,00')).toBeInTheDocument()
    expect(screen.getByText('Subtotal').nextElementSibling).toHaveTextContent('R 100,00')
    expect(screen.getByText('VAT amount').nextElementSibling).toHaveTextContent('R 15,00')
    expect(screen.getByText('Total').nextElementSibling).toHaveTextContent('R 120,00')
  })
  it('keeps separate stock lines for the same product with their own serials and prices', () => {
    state.order = { ...ORDER, items: [ORDER.items[0], { ...ORDER.items[0], quantity: 1, unitPrice: 75,
      batch: { ...ORDER.items[0].batch, id: 'batch-2', serialNumber: 'SN-002', expiryDate: '2029-01-31' } }] }
    renderPage()
    const second = screen.getByText('SN-002').closest('tr')!
    expect(screen.getAllByText('Test Dressing')).toHaveLength(2)
    expect(within(second).getByText('31/01/2029')).toBeInTheDocument()
    expect(within(second).getAllByText('R 75,00')).toHaveLength(2)
  })
  it('uses readable fallbacks for missing optional fields', () => {
    state.order = { ...ORDER, deliveryDate: null, notes: '  ', items: [{ ...ORDER.items[0], batch: { ...ORDER.items[0].batch,
      serialNumber: null, expiryDate: null, product: { ...ORDER.items[0].batch.product, nappiCode: '' } } }] }
    renderPage()
    expect(screen.getAllByText('Not recorded')).toHaveLength(5)
  })
  it('uses the saved rep name for an older order without a linked rep', () => {
    state.order = { ...ORDER, salesRepUser: null }
    renderPage()
    expect(screen.getByText('Sales representative').nextElementSibling).toHaveTextContent('Old Rep Name')
  })
  it('lets managers view and return to the list without offering editing or loading reps', async () => {
    const user = userEvent.setup()
    renderPage('MANAGER')
    expect(screen.queryByRole('button', { name: 'Edit Order' })).toBeNull()
    expect(mocks.reps).not.toHaveBeenCalled()
    await user.click(screen.getByRole('link', { name: 'Back to Orders' }))
    screen.getByText('Orders list')
  })
  it.each(['ADMIN', 'SALES_REP'])('lets %s edit through the shared popup and refresh detail and list caches', async role => {
    const user = userEvent.setup({ delay: null })
    const { queryClient } = renderPage(role)
    queryClient.setQueryData(['GetOrderById', { id: ID }, 'user'], { order: ORDER })
    queryClient.setQueryData(['ListOrders', null], { orders: [ORDER] })
    await user.click(screen.getByRole('button', { name: 'Edit Order' }))
    expect(screen.getByLabelText('Delivery Date')).toHaveValue('2026-11-30')
    await user.selectOptions(screen.getByLabelText('Status'), 'CONFIRMED')
    await user.selectOptions(screen.getByLabelText('Sales Representative *'), 'rep-2')
    fireEvent.change(screen.getByLabelText('Delivery Date'), { target: { value: '2026-12-01' } })
    fireEvent.change(screen.getByLabelText('Order Notes'), { target: { value: 'Call on arrival' } })
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    await waitFor(() => expect(mocks.list).toHaveBeenCalledOnce())
    expect(mocks.update).toHaveBeenCalledExactlyOnceWith({ id: ID, status: 'CONFIRMED', salesRepUserId: 'rep-2', salesRep: 'Sam Sales', deliveryDate: '2026-12-01', notes: 'Call on arrival' })
    expect(mocks.detail).toHaveBeenCalledExactlyOnceWith({ id: ID }, { fetchPolicy: 'SERVER_ONLY' })
    expect(mocks.list).toHaveBeenCalledExactlyOnceWith({ fetchPolicy: 'SERVER_ONLY' })
    expect(queryClient.getQueryData(['GetOrderById', { id: ID }, 'user'])).toEqual({ order: { ...ORDER, status: 'CONFIRMED' } })
    expect(queryClient.getQueryData(['ListOrders', null])).toEqual({ orders: [] })
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it.each(['rejected', 'missing'])('keeps the edit popup and entered notes when the save is %s', async failure => {
    if (failure === 'rejected') mocks.update.mockRejectedValueOnce(new Error('Private database error'))
    else mocks.update.mockResolvedValueOnce({ order_update: null })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByRole('button', { name: 'Edit Order' }))
    fireEvent.change(screen.getByLabelText('Order Notes'), { target: { value: 'Keep this note' } })
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not update the order.')
    expect(screen.getByLabelText('Order Notes')).toHaveValue('Keep this note')
    expect(mocks.detail).not.toHaveBeenCalled()
  })
  it('reports a refresh failure as saved and closes the popup', async () => {
    mocks.detail.mockRejectedValueOnce(new Error('Offline'))
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByRole('button', { name: 'Edit Order' }))
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Order saved, but the latest details could not be refreshed.')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(mocks.update).toHaveBeenCalledOnce()
  })
  it.each(['loading', 'missing', 'error'])('handles an order that is %s', async condition => {
    state.isLoading = condition === 'loading'; state.order = null
    state.error = condition === 'error' ? new Error('Offline') : null
    renderPage()
    screen.getByText(condition === 'loading' ? 'Loading order...' : condition === 'missing' ? 'Order not found.' : 'Could not load the order. Please try again.')
    expect(screen.queryByRole('button', { name: 'Edit Order' })).toBeNull()
    if (condition === 'error') {
      await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
      expect(mocks.refetch).toHaveBeenCalledOnce()
    }
  })
})
