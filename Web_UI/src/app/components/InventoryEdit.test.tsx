import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest'
import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Routes, Route } from 'react-router'
import { renderWithProviders } from '../../../test/utils'
import InventoryDetails from './InventoryDetails'

const PRODUCT = {
  id: 'product', name: 'Test Dressing', sku: 'TEST-001', gtin: '20000000001230', nappiCode: '999999901',
  unit: 'item', category: 'Dressings', description: 'Original description', minimumStock: 5, active: true,
  landedCost: 110, manufacturerReference: 'REF-001', imageUrl: null,
  manufacturer: { id: 'manufacturer-1', name: 'Test Manufacturer' },
  productBatches: [{
    id: 'batch', batchNumber: 'B-001', lotNumber: 'LOT-001', serialNumber: null as string | null,
    status: 'AVAILABLE', purchasePrice: 100, quantityReceived: 50, receivedDate: '2026-10-01',
    manufactureDate: '2026-01-01', expiryDate: '2028-10-31', courierCost: 5, bankFee: 2, landedCost: 107,
    supplier: { id: 'supplier-1', name: 'Test Supplier' },
    inventory: [{ quantity: 30, location: { id: 'location-1', name: 'Main Store' } }],
  }],
}
const state = vi.hoisted(() => ({ product: null as unknown }))
const mocks = vi.hoisted(() => ({ updateItem: vi.fn(), updateProduct: vi.fn(), list: vi.fn() }))
vi.mock('@dataconnect/generated/react', async () => {
  const { useQuery } = await import('@tanstack/react-query')
  return {
    useListProducts: () => useQuery({ queryKey: ['ListProducts', null], queryFn: async () => ({ products: [state.product] }), initialData: { products: [state.product] }, staleTime: Infinity }),
    useUpdateInventoryItem: () => ({ mutateAsync: mocks.updateItem }),
    useUpdateInventoryProduct: () => ({ mutateAsync: mocks.updateProduct }),
  }
})
vi.mock('@dataconnect/generated', async importOriginal => ({
  ...(await importOriginal<typeof import('@dataconnect/generated')>()), listProducts: mocks.list,
}))
vi.mock('../hooks/useInventoryLookups', () => ({ useInventoryLookups: () => ({
  manufacturers: { data: [{ id: 'manufacturer-1', name: 'Test Manufacturer' }, { id: 'manufacturer-2', name: 'New Manufacturer' }] },
  suppliers: { data: [{ id: 'supplier-1', name: 'Test Supplier' }, { id: 'supplier-2', name: 'New Supplier' }] },
  locations: { data: [{ id: 'location-1', name: 'Main Store' }, { id: 'location-2', name: 'Cold Room' }, { id: 'location-3', name: 'New Store' }] },
}) }))
function renderPage(role = 'ADMIN') {
  return renderWithProviders(<Routes><Route path="/inventory/:id" element={<InventoryDetails />} /></Routes>, { initialEntries: ['/inventory/product'], role })
}
async function openEditor() {
  const user = userEvent.setup({ delay: null })
  await user.click(screen.getByRole('button', { name: 'Edit Item' }))
  return user
}
function change(label: string, value: string) { fireEvent.change(screen.getByLabelText(label), { target: { value } }) }
beforeEach(() => {
  state.product = structuredClone(PRODUCT)
  mocks.updateItem.mockReset().mockResolvedValue({ product_update: { id: 'product' }, productBatch_update: { id: 'batch' } })
  mocks.updateProduct.mockReset().mockResolvedValue({ product_update: { id: 'product' } })
  mocks.list.mockReset().mockResolvedValue({ data: { products: [{ ...PRODUCT, name: 'Updated Dressing' }] } })
})
afterEach(() => vi.restoreAllMocks())

describe('Edit Inventory popup', () => {
  it.each(['MANAGER', 'SALES_REP', 'SUPPLIER_COORDINATOR'])('does not offer editing to %s', role => {
    renderPage(role)
    expect(screen.queryByRole('button', { name: 'Edit Item' })).toBeNull()
  })
  it('prefills details for an inventory clerk, and Cancel discards edits', async () => {
    renderPage('INVENTORY_CLERK')
    const user = await openEditor()
    expect(screen.getByLabelText('Product Name *')).toHaveValue('Test Dressing')
    expect(screen.getByLabelText('Batch Number *')).toHaveValue('B-001')
    expect(screen.getByLabelText('Current Stock Quantity *')).toHaveValue(30)
    change('Product Name *', 'Discard me')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(mocks.updateItem).not.toHaveBeenCalled()
    await openEditor()
    expect(screen.getByLabelText('Product Name *')).toHaveValue('Test Dressing')
  })
  it('saves every edited product, batch and stock field together and displays fresh server data', async () => {
    renderPage()
    const user = await openEditor()
    for (const [label, value] of Object.entries({
      'Product Name *': ' Updated Dressing ', 'SKU *': ' NEW-SKU ', 'Manufacturer *': 'manufacturer-2',
      'Category': 'New category', 'GTIN': '20000000001247', 'NAPPI Code': '999999902', 'Manufacturer Reference': 'REF-002',
      'Unit': 'box', 'Minimum Stock': '2', 'Product Landed Cost': '125.50',
      'Description': 'Updated description', 'Batch Number *': ' B-002 ', 'Supplier *': 'supplier-2',
      'Serial Number': ' SN-002 ', 'Lot Number': 'LOT-002', 'Batch Status *': 'RESERVED',
      'Manufacture Date': '2026-02-01', 'Expiry Date': '2029-12-31', 'Received Date *': '2026-10-15',
      'Quantity Received *': '30', 'Purchase Price *': '120.25',
      'Batch Landed Cost': '124.75', 'Inventory Location *': 'location-3', 'Current Stock Quantity *': '30',
    })) change(label, value)
    await user.click(screen.getByLabelText('Active product'))
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    await screen.findByRole('heading', { name: 'Updated Dressing' })
    expect(mocks.updateItem).toHaveBeenCalledExactlyOnceWith({
      productId: 'product', name: 'Updated Dressing', sku: 'NEW-SKU', manufacturerId: 'manufacturer-2',
      gtin: '20000000001247', nappiCode: '999999902', manufacturerReference: 'REF-002', category: 'New category',
      unit: 'box', description: 'Updated description', minimumStock: 2, productLandedCost: 125.5,
      active: false,
      batchId: 'batch', batchNumber: 'B-002', supplierId: 'supplier-2', serialNumber: 'SN-002', lotNumber: 'LOT-002', status: 'RESERVED',
      manufactureDate: '2026-02-01', expiryDate: '2029-12-31', receivedDate: '2026-10-15', quantityReceived: 30,
      purchasePrice: 120.25, batchLandedCost: 124.75,
      originalLocationId: 'location-1', expectedQuantity: 30, locationId: 'location-3', quantity: 30,
    })
    expect(mocks.list).toHaveBeenCalledExactlyOnceWith({ fetchPolicy: 'SERVER_ONLY' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('clears optional values using null while retaining required quantities and prices', async () => {
    renderPage()
    const user = await openEditor()
    for (const label of ['GTIN', 'NAPPI Code', 'Manufacturer Reference', 'Description', 'Category', 'Unit', 'Minimum Stock', 'Product Landed Cost', 'Serial Number', 'Lot Number', 'Manufacture Date', 'Expiry Date', 'Batch Landed Cost']) change(label, '')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(mocks.updateItem).toHaveBeenCalledWith(expect.objectContaining({ gtin: null, nappiCode: null, minimumStock: null, productLandedCost: null, serialNumber: null, lotNumber: null, manufactureDate: null, expiryDate: null, batchLandedCost: null, quantity: 30, quantityReceived: 50, purchasePrice: 100 }))
  })
  it('does not expose or overwrite courier cost, bank fee or image URL', async () => {
    state.product = { ...PRODUCT, imageUrl: 'https://example.com/existing.png' }
    renderPage()
    const user = await openEditor()
    for (const label of ['Courier Cost', 'Bank Fee', 'Image URL']) expect(screen.queryByLabelText(label)).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    const values = mocks.updateItem.mock.calls[0][0]
    for (const key of ['courierCost', 'bankFee', 'imageUrl']) expect(values).not.toHaveProperty(key)
  })
  it.each(['Product Name *', 'SKU *', 'Batch Number *'])('rejects whitespace-only %s', async label => {
    renderPage()
    const user = await openEditor()
    change(label, '   ')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(mocks.updateItem).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Please fill in all required fields.')
  })
  it.each(['Manufacturer *', 'Supplier *', 'Received Date *', 'Quantity Received *', 'Purchase Price *', 'Inventory Location *'])('requires %s', async label => {
    renderPage()
    const user = await openEditor()
    change(label, '')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(mocks.updateItem).not.toHaveBeenCalled()
    expect(screen.getByLabelText(label)).toBeInvalid()
  })
  it.each(['negative stock', 'fractional stock', 'date order'])('rejects invalid %s', async scenario => {
    renderPage()
    const user = await openEditor()
    if (scenario === 'negative stock') change('Current Stock Quantity *', '-1')
    if (scenario === 'fractional stock') change('Current Stock Quantity *', '1.5')
    if (scenario === 'date order') change('Manufacture Date', '2030-01-01')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(mocks.updateItem).not.toHaveBeenCalled()
    screen.getByRole('dialog')
  })
  it('edits the chosen batch and warehouse row without overwriting another location', async () => {
    const second = { ...PRODUCT.productBatches[0], id: 'batch-2', batchNumber: 'B-002', serialNumber: 'BULK-SERIAL', inventory: [
      { quantity: 10, location: { id: 'location-1', name: 'Main Store' } }, { quantity: 20, location: { id: 'location-2', name: 'Cold Room' } },
    ] }
    state.product = { ...PRODUCT, productBatches: [PRODUCT.productBatches[0], second] }
    renderPage()
    const user = await openEditor()
    await user.selectOptions(screen.getByLabelText('Batch to edit'), 'batch-2')
    await user.selectOptions(screen.getByLabelText('Stock location to edit'), '1')
    expect(screen.getByLabelText('Current Stock Quantity *')).toHaveValue(20)
    expect(within(screen.getByLabelText('Inventory Location *')).queryByRole('option', { name: 'Main Store' })).toBeNull()
    change('Current Stock Quantity *', '15')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(mocks.updateItem).toHaveBeenCalledWith(expect.objectContaining({ batchId: 'batch-2', serialNumber: 'BULK-SERIAL', quantityReceived: 50, originalLocationId: 'location-2', expectedQuantity: 20, locationId: 'location-2', quantity: 15 }))
  })
  it('edits a product with no batches without creating stock', async () => {
    state.product = { ...PRODUCT, productBatches: [] }
    renderPage()
    const user = await openEditor()
    expect(screen.queryByLabelText('Batch Number *')).toBeNull()
    change('Product Name *', 'Updated Dressing')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(mocks.updateProduct).toHaveBeenCalledWith(expect.objectContaining({ productId: 'product', name: 'Updated Dressing' }))
    expect(mocks.updateItem).not.toHaveBeenCalled()
  })
  it('can assign a location when the batch has no stock row yet', async () => {
    state.product = { ...PRODUCT, productBatches: [{ ...PRODUCT.productBatches[0], inventory: [] }] }
    renderPage()
    const user = await openEditor()
    change('Inventory Location *', 'location-1')
    change('Current Stock Quantity *', '10')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(mocks.updateItem).toHaveBeenCalledWith(expect.objectContaining({ batchId: 'batch', originalLocationId: null, expectedQuantity: 0, locationId: 'location-1', quantity: 10 }))
  })
  it('keeps entered details and a clean error when the transaction fails', async () => {
    mocks.updateItem.mockRejectedValueOnce(new Error('duplicate key: private database detail'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    renderPage()
    const user = await openEditor()
    change('SKU *', 'NEW-SKU')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save inventory.')
    expect(screen.getByLabelText('SKU *')).toHaveValue('NEW-SKU')
    expect(screen.queryByText(/private database detail/)).toBeNull()
    expect(mocks.list).not.toHaveBeenCalled()
  })
  it('does not report a save failure when only refreshing fails', async () => {
    mocks.list.mockRejectedValueOnce(new Error('Offline'))
    renderPage()
    const user = await openEditor()
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Inventory saved, but the latest details could not be refreshed.')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(mocks.updateItem).toHaveBeenCalledOnce()
  })
})
