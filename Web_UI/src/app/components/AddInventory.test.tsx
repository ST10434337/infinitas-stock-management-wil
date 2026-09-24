import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { renderWithProviders } from '../../../test/utils'
import AddInventory from './AddInventory'

// Stand-ins for each hook's mutateAsync, which resolves to the mutation's data.
const mocks = vi.hoisted(() => ({
  createProduct: vi.fn(),
  createFullInventoryRecord: vi.fn(),
}))

vi.mock('@dataconnect/generated/react', () => ({
  useCreateProduct: () => ({ mutateAsync: mocks.createProduct }),
  useCreateFullInventoryRecord: () => ({ mutateAsync: mocks.createFullInventoryRecord }),
}))

const MANUFACTURER_ID = '0b9f6a52-3c1e-4d7a-9f10-2a6c1d8e4b01'
const SUPPLIER_ID = '5d2e8c71-9a4b-4f36-b8d2-7e1f0c3a6b02'
const LOCATION_ID = '9a7c3e15-6b2d-4c8f-a1e4-3f5b9d0c7e03'
const PRODUCT_ID = 'c4e1a9d6-2f7b-4e3a-8c5d-1b9f6e0a2d04'

const PRODUCT_FAILED_MESSAGE = 'Could not save the product. Please try again.'
const PARTIAL_SAVE_MESSAGE =
  'The product was created, but its batch and stock could not be saved. Please do not submit again.'

// Every field the form marks with *, and a valid value for it.
const REQUIRED_FIELDS: Record<string, string> = {
  'Product Name *': 'Panado 500mg',
  'Manufacturer ID *': MANUFACTURER_ID,
  'SKU *': 'PAN-500',
  'Batch Number *': 'B-2026-001',
  'Supplier ID *': SUPPLIER_ID,
  'Received Date *': '2026-09-20',
  'Quantity Received *': '50',
  'Purchase Price *': '12.50',
  'Location ID *': LOCATION_ID,
}

// NOTE: The form's <label>s aren't linked to their inputs (no htmlFor/id), so getByLabelText
// can't find them. Until that's fixed, find the visible label and take the field beside it.
function field(label: string) {
  const input = screen.getByText(label).parentElement?.querySelector('input, textarea')
  if (!input) throw new Error(`No field found next to the label "${label}"`)
  return input as HTMLInputElement | HTMLTextAreaElement
}

async function fillRequiredFields(user: UserEvent, { except }: { except?: string } = {}) {
  for (const [label, value] of Object.entries(REQUIRED_FIELDS)) {
    if (label !== except) await user.type(field(label), value)
  }
}

// A stand-in list page, so the test can see where the form sends the user.
function renderAddInventory() {
  return renderWithProviders(
    <Routes>
      <Route path="/inventory/add" element={<AddInventory />} />
      <Route path="/inventory" element={<h1>Inventory list</h1>} />
    </Routes>,
    { initialEntries: ['/inventory/add'] },
  )
}

beforeEach(() => {
  mocks.createProduct.mockReset().mockResolvedValue({ product_insert: { id: PRODUCT_ID } })
  mocks.createFullInventoryRecord.mockReset().mockResolvedValue({ productBatch_insert: { id: 'batch-1' } })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('AddInventory', () => {
  it('saves the product, then its batch and stock, and returns to the inventory list', async () => {
    // delay: null skips the pause between keystrokes, which makes typing the long IDs slow.
    const user = userEvent.setup({ delay: null })
    renderAddInventory()

    await user.type(field('Product Name *'), 'Panado 500mg')
    await user.type(field('Manufacturer ID *'), MANUFACTURER_ID)
    await user.type(field('SKU *'), 'PAN-500')
    await user.type(field('GTIN'), '06001234567890')
    await user.type(field('Minimum Stock'), '20')
    await user.type(field('Batch Number *'), 'B-2026-001')
    await user.type(field('Supplier ID *'), SUPPLIER_ID)
    await user.type(field('Expiry Date'), '2027-03-31')
    await user.type(field('Received Date *'), '2026-09-20')
    await user.type(field('Quantity Received *'), '50')
    await user.type(field('Purchase Price *'), '12.50')
    await user.type(field('Location ID *'), LOCATION_ID)
    await user.click(screen.getByRole('button', { name: 'Save to Inventory' }))

    // findByRole fails the test if the list page never appears.
    await screen.findByRole('heading', { name: 'Inventory list' })

    // Blank optional fields (category, NAPPI code, unit, description) are left out, as CreateOrder
    // does, not sent as "". GTIN and NAPPI code are @unique, so a second "" would clash.
    expect(mocks.createProduct).toHaveBeenCalledExactlyOnceWith({
      name: 'Panado 500mg',
      sku: 'PAN-500',
      manufacturerId: MANUFACTURER_ID,
      gtin: '06001234567890',
      minimumStock: 20,
    })
    // The batch is linked to the product just created, and all received stock goes to the one location.
    expect(mocks.createFullInventoryRecord).toHaveBeenCalledExactlyOnceWith({
      productId: PRODUCT_ID,
      supplierId: SUPPLIER_ID,
      batchNumber: 'B-2026-001',
      quantityReceived: 50,
      purchasePrice: 12.5,
      status: 'AVAILABLE',
      expiryDate: '2027-03-31',
      locationId: LOCATION_ID,
      inventoryQuantity: 50,
    })
  })

  it.each(Object.keys(REQUIRED_FIELDS))('does not save when "%s" is empty', async (emptyLabel) => {
    const user = userEvent.setup({ delay: null })
    renderAddInventory()

    await fillRequiredFields(user, { except: emptyLabel })
    await user.click(screen.getByRole('button', { name: 'Save to Inventory' }))

    expect(mocks.createProduct).not.toHaveBeenCalled()
    expect(mocks.createFullInventoryRecord).not.toHaveBeenCalled()
    // Still on the form (getByRole fails the test if the heading is gone).
    screen.getByRole('heading', { name: 'Add New Inventory Item' })
  })

  it('shows an error, stays on the form and creates no batch when the product cannot be saved', async () => {
    // e.g. a duplicate SKU, which the database rejects (SKU is @unique).
    mocks.createProduct.mockRejectedValue(new Error('duplicate key value violates unique constraint "product_sku_uidx"'))
    // The component logs the real error; keep it out of the test output.
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderAddInventory()

    await fillRequiredFields(user)
    await user.click(screen.getByRole('button', { name: 'Save to Inventory' }))

    // A fixed message, not the database error text.
    await screen.findByText(PRODUCT_FAILED_MESSAGE)
    expect(mocks.createFullInventoryRecord).not.toHaveBeenCalled()
    screen.getByRole('heading', { name: 'Add New Inventory Item' })
  })

  it('shows a partial-save error, logs the cause and stays on the form when the batch and stock cannot be saved', async () => {
    // e.g. a mistyped Supplier ID, which the database rejects.
    const batchError = new Error('insert violates foreign key constraint "productBatch_supplierId_fkey"')
    mocks.createFullInventoryRecord.mockRejectedValue(batchError)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderAddInventory()

    await fillRequiredFields(user)
    await user.click(screen.getByRole('button', { name: 'Save to Inventory' }))

    await screen.findByText(PARTIAL_SAVE_MESSAGE)
    expect(mocks.createProduct).toHaveBeenCalledOnce()
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), batchError)
    screen.getByRole('heading', { name: 'Add New Inventory Item' })
  })

  it('clears the previous error when the form is submitted again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    // The first save fails. The second never finishes, so the test can look at the form mid-save.
    mocks.createProduct
      .mockRejectedValueOnce(new Error('network error'))
      .mockReturnValueOnce(new Promise(() => {}))
    const user = userEvent.setup({ delay: null })
    renderAddInventory()

    await fillRequiredFields(user)
    await user.click(screen.getByRole('button', { name: 'Save to Inventory' }))
    await screen.findByText(PRODUCT_FAILED_MESSAGE)

    await user.click(screen.getByRole('button', { name: 'Save to Inventory' }))

    expect(mocks.createProduct).toHaveBeenCalledTimes(2)
    expect(screen.queryByText(PRODUCT_FAILED_MESSAGE)).toBeNull()
  })

  it('does not start a second save while the first is still in progress', async () => {
    // The first save never finishes, so the form stays mid-save.
    mocks.createProduct.mockReturnValue(new Promise(() => {}))
    const user = userEvent.setup({ delay: null })
    renderAddInventory()

    await fillRequiredFields(user)
    const saveButton = screen.getByRole('button', { name: 'Save to Inventory' })
    await user.click(saveButton)
    await user.click(saveButton)

    expect(mocks.createProduct).toHaveBeenCalledOnce()
  })

  it('returns to the inventory list without saving when Cancel is clicked', async () => {
    const user = userEvent.setup({ delay: null })
    renderAddInventory()

    await fillRequiredFields(user)
    await user.click(screen.getByRole('link', { name: 'Cancel' }))

    await screen.findByRole('heading', { name: 'Inventory list' })
    expect(mocks.createProduct).not.toHaveBeenCalled()
    expect(mocks.createFullInventoryRecord).not.toHaveBeenCalled()
  })
})

// Gaps found while writing these tests, parked for later discussion.
describe('AddInventory: known gaps', () => {
  it.todo('saves the Received Date the user enters (CreateFullInventoryRecord ignores it and stores request.time)')
  it.todo('leaves no product without a batch if CreateFullInventoryRecord fails after CreateProduct (backend/integration test)')
  it.todo('stops a resubmit after a partial save (the message says "Please do not submit again", but Save is enabled again)')
  it.todo('finds each field by its label (the labels are not linked to their inputs yet)')
  it.todo('announces save errors to screen readers (the error banner has no role="alert")')
})
