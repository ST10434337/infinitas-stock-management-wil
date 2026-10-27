import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event' // (Testing Library. 2025)
import { Route, Routes } from 'react-router'
import { renderWithProviders } from '../../../test/utils'
import AddInventory from './AddInventory'

const MANUFACTURER_ID = '0b9f6a52-3c1e-4d7a-9f10-2a6c1d8e4b01'
const SUPPLIER_ID = '5d2e8c71-9a4b-4f36-b8d2-7e1f0c3a6b02'
const LOCATION_ID = '9a7c3e15-6b2d-4c8f-a1e4-3f5b9d0c7e03'

// What the dropdown queries return. The option each test picks is listed second,
// so a form that always sent the first option would be caught
const LOOKUP_RESULTS: Record<string, unknown> = {
  ListManufacturers: {
    manufacturers: [
      { id: 'e2d4b6a8-1c3e-4f5a-9b7c-8d6e4f2a0c11', name: 'Acme Medical', country: null },
      { id: MANUFACTURER_ID, name: 'Beta Pharma', country: 'South Africa' },
    ],
  },
  ListSuppliers: {
    suppliers: [
      { id: 'f3e5c7b9-2d4f-4a6b-8c9d-9e7f5a3b1d22', name: 'Acme Distribution' },
      { id: SUPPLIER_ID, name: 'MedSupply Co' },
    ],
  },
  ListInventoryLocations: {
    inventoryLocations: [
      { id: 'a4f6d8c0-3e5a-4b7c-9d0e-0f8a6b4c2e33', name: 'Main Warehouse' },
      { id: LOCATION_ID, name: 'Cold Room' },
    ],
  },
}

// Stand-in for the combined mutation's mutateAsync, which resolves to the mutation's data
const mocks = vi.hoisted(() => ({
  createProductWithInventory: vi.fn(),
}))

vi.mock('@dataconnect/generated/react', () => ({
  useCreateProductWithInventory: () => ({ mutateAsync: mocks.createProductWithInventory }),
}))

// The dropdowns load through useInventoryLookups, which runs queries by name. Answer those
// names here, so the real hook runs and a misspelt query name fails the test
vi.mock('firebase/data-connect', async (importOriginal) => ({
  ...(await importOriginal<typeof import('firebase/data-connect')>()),
  queryRef: (_dataConnect: unknown, operationName: string) => ({ operationName }),
  executeQuery: async ({ operationName }: { operationName: string }) => {
    if (!(operationName in LOOKUP_RESULTS)) throw new Error(`Unexpected query: ${operationName}`)
    return { data: LOOKUP_RESULTS[operationName] }
  },
}))

// Every field the form marks with *, and a valid value for it (the option text for dropdowns)
const REQUIRED_FIELDS: Record<string, string> = {
  'Product Name *': 'Panado 500mg',
  'Manufacturer *': 'Beta Pharma (South Africa)',
  'SKU *': 'PAN-500',
  'Batch Number *': 'B-2026-001',
  'Supplier *': 'MedSupply Co',
  'Received Date *': '2026-09-20',
  'Quantity Received *': '50',
  'Purchase Price *': '12.50',
  'Inventory Location *': 'Cold Room',
}

// NOTE: The form's <label>s aren't linked to their inputs (no htmlFor/id), so getByLabelText
// can't find them. Find the visible label and take the field beside it instead (Testing Library. 2023).
function field(label: string) {
  const input = screen.getByText(label).parentElement?.querySelector('input, select, textarea')
  if (!input) throw new Error(`No field found next to the label "${label}"`)
  return input as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
}

/** Types into a text field, or picks the option with this text from a dropdown. */
async function fill(user: UserEvent, label: string, value: string) {
  const input = field(label)
  if (input instanceof HTMLSelectElement) {
    // Options appear once the lookup query resolves.
    await screen.findByRole('option', { name: value })
    await user.selectOptions(input, value)
  } else {
    await user.type(input, value)
  }
}

async function fillRequiredFields(user: UserEvent, { except }: { except?: string } = {}) {
  for (const [label, value] of Object.entries(REQUIRED_FIELDS)) {
    if (label !== except) await fill(user, label, value)
  }
}

// A stand-in list page, so the test can see where the form sends the user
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
  mocks.createProductWithInventory.mockReset().mockResolvedValue({
    product_insert: { id: 'c4e1a9d6-2f7b-4e3a-8c5d-1b9f6e0a2d04' },
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('AddInventory', () => {
  it('saves the product, its batch and its stock in one call, then returns to the inventory list', async () => {
    // delay: null skips the pause between keystrokes, which makes typing slow (Testing Library. 2023; Testing Library. 2024).
    const user = userEvent.setup({ delay: null })
    renderAddInventory()

    await fill(user, 'Product Name *', 'Panado 500mg')
    await fill(user, 'Category', 'Analgesics')
    await fill(user, 'Manufacturer *', 'Beta Pharma (South Africa)')
    // Spaces around a SKU would let "PAN-500" be saved a second time as " PAN-500"
    await fill(user, 'SKU *', '  PAN-500 ')
    await fill(user, 'GTIN', '06001234567890')
    await fill(user, 'NAPPI Code', '704522001')
    await fill(user, 'Unit', 'Box of 24')
    await fill(user, 'Description', 'Paracetamol tablets')
    await fill(user, 'Minimum Stock', '20')
    await fill(user, 'Batch Number *', 'B-2026-001')
    await fill(user, 'Serial Number', '  TEST-SN-001  ')
    await fill(user, 'Supplier *', 'MedSupply Co')
    await fill(user, 'Expiry Date', '2027-03-31')
    await fill(user, 'Received Date *', '2026-09-20')
    await fill(user, 'Quantity Received *', '1')
    await fill(user, 'Purchase Price *', '12.50')
    await fill(user, 'Inventory Location *', 'Cold Room')
    await user.click(screen.getByRole('button', { name: 'Save to Inventory' }))

    // findByRole fails the test if the list page never appears (Testing Library. 2023)
    await screen.findByRole('heading', { name: 'Inventory list' })

    // One call, so the product, batch and stock are saved together or not at all
    // Received Date is not sent: the database records the save time
    expect(mocks.createProductWithInventory).toHaveBeenCalledExactlyOnceWith({
      name: 'Panado 500mg',
      sku: 'PAN-500',
      manufacturerId: MANUFACTURER_ID,
      gtin: '06001234567890',
      nappiCode: '704522001',
      description: 'Paracetamol tablets',
      category: 'Analgesics',
      unit: 'Box of 24',
      minimumStock: 20,
      supplierId: SUPPLIER_ID,
      batchNumber: 'B-2026-001',
      serialNumber: 'TEST-SN-001',
      quantityReceived: 1,
      purchasePrice: 12.5,
      expiryDate: '2027-03-31',
      locationId: LOCATION_ID,
    })
  })

  it('sends blank optional fields as null', async () => {
    const user = userEvent.setup({ delay: null })
    renderAddInventory()

    await fillRequiredFields(user)
    await fill(user, 'Serial Number', '   ')
    await user.click(screen.getByRole('button', { name: 'Save to Inventory' }))

    await screen.findByRole('heading', { name: 'Inventory list' })

    // Never "": GTIN and NAPPI code are unique, and many nulls are allowed but a second "" would clash
    expect(mocks.createProductWithInventory).toHaveBeenCalledExactlyOnceWith({
      name: 'Panado 500mg',
      sku: 'PAN-500',
      manufacturerId: MANUFACTURER_ID,
      gtin: null,
      nappiCode: null,
      description: null,
      category: null,
      unit: null,
      minimumStock: null,
      supplierId: SUPPLIER_ID,
      batchNumber: 'B-2026-001',
      serialNumber: null,
      quantityReceived: 50,
      purchasePrice: 12.5,
      expiryDate: null,
      locationId: LOCATION_ID,
    })
  })

  it.each(Object.keys(REQUIRED_FIELDS))('does not save when "%s" is empty', async (emptyLabel) => {
    const user = userEvent.setup({ delay: null })
    renderAddInventory()

    await fillRequiredFields(user, { except: emptyLabel })
    await user.click(screen.getByRole('button', { name: 'Save to Inventory' }))

    expect(mocks.createProductWithInventory).not.toHaveBeenCalled()
    // Still on the form (getByRole fails the test if the heading is gone)
    screen.getByRole('heading', { name: 'Add New Inventory Item' })
  })

  it('does not save a negative quantity received', async () => {
    const user = userEvent.setup({ delay: null })
    renderAddInventory()

    await fillRequiredFields(user, { except: 'Quantity Received *' })
    await fill(user, 'Quantity Received *', '-5')
    // Make sure -5 really was entered, so the test can't pass just because the field is empty
    expect(field('Quantity Received *').value).toBe('-5')
    await user.click(screen.getByRole('button', { name: 'Save to Inventory' }))

    expect(mocks.createProductWithInventory).not.toHaveBeenCalled()
    screen.getByRole('heading', { name: 'Add New Inventory Item' })
  })

  it.each(['SKU', 'serial number'])('shows a clean error when a duplicate %s is rejected and keeps the form usable', async (duplicate) => {
    // SKU is @unique, so the database rejects a duplicate. The save is one transaction, so
    // nothing else (batch, stock) is saved either
    mocks.createProductWithInventory.mockRejectedValue(
      new Error(`duplicate key value violates unique constraint for ${duplicate}`),
    )
    // The page logs the real error; keep it out of the test output.
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderAddInventory()

    await fillRequiredFields(user)
    if (duplicate === 'serial number') {
      await fill(user, 'Serial Number', 'EXISTING-SERIAL')
      await user.clear(field('Quantity Received *'))
      await fill(user, 'Quantity Received *', '1')
    }
    await user.click(screen.getByRole('button', { name: 'Save to Inventory' }))

    // A fixed message, not the database's error text
    await screen.findByText('Failed to save item. Please try again.')
    expect(screen.queryByText(/duplicate key/)).toBeNull()
    screen.getByRole('heading', { name: 'Add New Inventory Item' })
    // Save is usable again, e.g. after correcting the SKU
    expect((screen.getByRole('button', { name: 'Save to Inventory' }) as HTMLButtonElement).disabled).toBe(false)
  })

  it.each([0, 30])('allows quantity %s when a serial number is supplied', async (quantity) => {
    const user = userEvent.setup({ delay: null })
    renderAddInventory()
    await fillRequiredFields(user, { except: 'Quantity Received *' })
    await fill(user, 'Serial Number', 'TEST-SN-001')
    await fill(user, 'Quantity Received *', String(quantity))
    await user.click(screen.getByRole('button', { name: 'Save to Inventory' }))
    await screen.findByRole('heading', { name: 'Inventory list' })
    expect(mocks.createProductWithInventory).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ serialNumber: 'TEST-SN-001', quantityReceived: quantity }))
  })

  it('only saves once when Save is double-clicked', async () => {
    // Keep the save in progress, so the second click lands while the first is still running
    let finishSave!: (data: unknown) => void
    mocks.createProductWithInventory.mockReturnValue(new Promise((resolve) => (finishSave = resolve)))
    const user = userEvent.setup({ delay: null })
    renderAddInventory()

    await fillRequiredFields(user)
    // dblClick simulates the user's double-click interaction. (Testing Library. 2025)
    await user.dblClick(screen.getByRole('button', { name: 'Save to Inventory' }))

    expect(mocks.createProductWithInventory).toHaveBeenCalledOnce()

    // Let the save finish, so the page isn't left mid-update when the test ends
    finishSave({ product_insert: { id: 'c4e1a9d6-2f7b-4e3a-8c5d-1b9f6e0a2d04' } })
    await screen.findByRole('heading', { name: 'Inventory list' })
  })

  it('returns to the inventory list without saving when Cancel is clicked', async () => {
    const user = userEvent.setup({ delay: null })
    renderAddInventory()

    // A complete form, so it would be saved if Cancel ever submitted it
    await fillRequiredFields(user)
    await user.click(screen.getByRole('link', { name: 'Cancel' }))

    await screen.findByRole('heading', { name: 'Inventory list' })
    expect(mocks.createProductWithInventory).not.toHaveBeenCalled()
  })
})

/*

Testing Library. 2023. Async Methods. [Online]. Available at: https://testing-library.com/docs/dom-testing-library/api-async/ [Accessed 2 October 2026].
Testing Library. 2023. Setup. [Online]. Available at: https://testing-library.com/docs/user-event/setup/ [Accessed 2 October 2026].
Testing Library. 2023. Utility APIs. [Online]. Available at: https://testing-library.com/docs/user-event/utility/ [Accessed 2 October 2026].
Testing Library. 2024. Options. [Online]. Available at: https://testing-library.com/docs/user-event/options/ [Accessed 2 October 2026].
Testing Library. 2025. API. [Online]. Available at: https://testing-library.com/docs/react-testing-library/api/ [Accessed 2 October 2026].
Testing Library. 2025. Convenience APIs. [Online]. Available at: https://testing-library.com/docs/user-event/convenience/ [Accessed 2 October 2026].

*/
