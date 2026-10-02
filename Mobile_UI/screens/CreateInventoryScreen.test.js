import { Alert } from 'react-native'
import { screen, userEvent, within } from '@testing-library/react-native' // (Callstack, n.d.)
import CreateInventoryScreen from './CreateInventoryScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

const MANUFACTURER_ID = '0b9f6a52-3c1e-4d7a-9f10-2a6c1d8e4b01'
const SUPPLIER_ID = '5d2e8c71-9a4b-4f36-b8d2-7e1f0c3a6b02'
const LOCATION_ID = '9a7c3e15-6b2d-4c8f-a1e4-3f5b9d0c7e03'

// What the lookup queries return. The option each test picks is listed second,
// so a form that always sent the first option would be caught
const mockLookups = {
  manufacturers: [
    { id: 'e2d4b6a8-1c3e-4f5a-9b7c-8d6e4f2a0c11', name: 'Acme Medical', country: null },
    { id: MANUFACTURER_ID, name: 'Beta Pharma', country: 'South Africa' },
  ],
  suppliers: [
    { id: 'f3e5c7b9-2d4f-4a6b-8c9d-9e7f5a3b1d22', name: 'Acme Distribution' },
    { id: SUPPLIER_ID, name: 'MedSupply Co' },
  ],
  inventoryLocations: [
    { id: 'a4f6d8c0-3e5a-4b7c-9d0e-0f8a6b4c2e33', name: 'Main Warehouse' },
    { id: LOCATION_ID, name: 'Cold Room' },
  ],
  // Out of order, with a spaces-padded duplicate and null, empty and spaces-only categories
  products: ['Cardiology', '  Antiseptics ', null, 'Analgesics', '', 'Antiseptics', '   '].map((category, i) => ({
    id: `product-${i}`,
    category,
  })),
}

// Stand-in for the combined mutation's mutateAsync, which resolves to the mutation's data (Jest, 2026)
const mockCreateProductWithInventory = jest.fn()

jest.mock('@dataconnect/generated/react', () => ({
  useCreateProductWithInventory: () => ({
    mutateAsync: (...args) => mockCreateProductWithInventory(...args),
    isPending: false,
  }),
  useListManufacturers: () => ({ data: { manufacturers: mockLookups.manufacturers } }),
  useListSuppliers: () => ({ data: { suppliers: mockLookups.suppliers } }),
  useListInventoryLocations: () => ({ data: { inventoryLocations: mockLookups.inventoryLocations } }),
  useListProducts: () => ({ data: { products: mockLookups.products } }),
}))

// The fields picked from a pop-up list rather than typed
const SELECT_FIELDS = ['Category', 'Manufacturer', 'Supplier', 'Warehouse']

// Every required field, and a valid value for it (the option text for pop-up lists)
const REQUIRED_FIELDS = {
  'Product Name': 'Panado 500mg',
  Manufacturer: 'Beta Pharma (South Africa)',
  SKU: 'PAN-500',
  Supplier: 'MedSupply Co',
  Warehouse: 'Cold Room',
  'Batch Number': 'B-2026-001',
  'Quantity Received': '50',
  'Purchase Price': '12.50',
}

// What a save of just the required fields sends, with every optional field blank
const REQUIRED_ONLY_INPUT = {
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
  quantityReceived: 50,
  purchasePrice: 12.5,
  expiryDate: null,
  locationId: LOCATION_ID,
}

// Enters text into a field, or opens a pop-up list and picks the option with this text
// Text is pasted rather than typed key by key, which is much faster with this many fields and still focuses, changes and leaves the field
async function fill(user, label, value) {
  if (SELECT_FIELDS.includes(label)) {
    await user.press(screen.getByRole('button', { name: label }))
    await user.press(screen.getByRole('button', { name: value }))
  } else {
    await user.paste(screen.getByLabelText(label), value)
  }
}

async function fillRequiredFields(user, { except } = {}) {
  for (const [label, value] of Object.entries(REQUIRED_FIELDS)) {
    if (label !== except) await fill(user, label, value)
  }
}

// Opens a pop-up list and reads its options (the only buttons without their own label), then closes it with the first option
async function optionsOf(user, label) {
  await user.press(screen.getByRole('button', { name: label }))
  const options = screen.getAllByRole('button').filter((button) => !button.props.accessibilityLabel)
  const names = options.map((option) => within(option).getByText(/\w/).props.children)
  await user.press(options[0])
  return names
}

function save(user) {
  return user.press(screen.getByText('Save Inventory Item'))
}

let navigation

beforeEach(() => {
  mockCreateProductWithInventory.mockReset().mockResolvedValue({
    product_insert: { id: 'c4e1a9d6-2f7b-4e3a-8c5d-1b9f6e0a2d04' },
  })
  // Each press waits a short real time by default, so the clock is faked and moved on by userEvent instead (advanceTimers below) -> (Jest, 2026)
  jest.useFakeTimers()
  jest.spyOn(Alert, 'alert').mockImplementation(() => {})
  navigation = createNavigation()
  renderWithProviders(<CreateInventoryScreen navigation={navigation} />)
})

afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
}) //  (Jest, 2026)

describe('CreateInventoryScreen', () => {
  it('lists the manufacturers, suppliers and warehouses from the database by name', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime }) // (Callstack, n.d.)

    // A manufacturer's country is shown when it has one
    expect(await optionsOf(user, 'Manufacturer')).toEqual(['Acme Medical', 'Beta Pharma (South Africa)'])
    expect(await optionsOf(user, 'Supplier')).toEqual(['Acme Distribution', 'MedSupply Co'])
    expect(await optionsOf(user, 'Warehouse')).toEqual(['Main Warehouse', 'Cold Room'])
  })

  it('saves the product, its batch and its stock in one call with the chosen ids, then goes back to Inventory', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fill(user, 'Product Name', 'Panado 500mg')
    await fill(user, 'Category', 'Analgesics')
    await fill(user, 'Manufacturer', 'Beta Pharma (South Africa)')
    await fill(user, 'NAPPI Code', '704522001')
    // Spaces around a SKU would let "PAN-500" be saved a second time as " PAN-500"
    await fill(user, 'SKU', '  PAN-500 ')
    await fill(user, 'GTIN', '06001234567890')
    await fill(user, 'Unit', 'Box of 24')
    await fill(user, 'Supplier', 'MedSupply Co')
    await fill(user, 'Warehouse', 'Cold Room')
    await fill(user, 'Batch Number', 'B-2026-001')
    await fill(user, 'Quantity Received', '50')
    await fill(user, 'Minimum Stock', '20')
    await fill(user, 'Purchase Price', '12.50')
    await fill(user, 'Expiry Date', '2027-03-31')
    await fill(user, 'Description', 'Paracetamol tablets')
    await save(user)

    // One call, so the product, batch and stock are saved together or not at all
    expect(mockCreateProductWithInventory).toHaveBeenCalledTimes(1)
    expect(mockCreateProductWithInventory).toHaveBeenCalledWith({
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
      quantityReceived: 50,
      purchasePrice: 12.5,
      expiryDate: '2027-03-31',
      locationId: LOCATION_ID,
    })
    expect(Alert.alert).toHaveBeenCalledWith('Success', expect.any(String))
    expect(navigation.goBack).toHaveBeenCalledTimes(1)
  })

  it('sends blank optional fields as null', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillRequiredFields(user)
    await save(user)

    // Never "": GTIN and NAPPI code are unique, and many nulls are allowed but a second "" would clash
    expect(mockCreateProductWithInventory).toHaveBeenCalledTimes(1)
    expect(mockCreateProductWithInventory).toHaveBeenCalledWith(REQUIRED_ONLY_INPUT)
  })

  it.each([
    ...Object.keys(REQUIRED_FIELDS).map((label) => [label, '']),
    // Spaces alone count as empty, since they would be trimmed away
    ['Product Name', '   '],
    ['Batch Number', '   '],
  ])('does not save when %s is %p, and says it is required', async (label, value) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillRequiredFields(user, { except: label })
    if (value) await fill(user, label, value)
    await save(user)

    expect(mockCreateProductWithInventory).not.toHaveBeenCalled()
    expect(Alert.alert).toHaveBeenCalledWith('Missing Field', `${label} is required.`)
    expect(navigation.goBack).not.toHaveBeenCalled()
  })

  it.each([
    ['Quantity Received', '-5', 'Quantity Received must be a whole number of 0 or more.'],
    ['Quantity Received', '2.5', 'Quantity Received must be a whole number of 0 or more.'],
    ['Quantity Received', 'abc', 'Quantity Received must be a whole number of 0 or more.'],
    ['Purchase Price', '-1', 'Purchase Price must be a number of 0 or more, with at most 2 decimals.'],
    ['Purchase Price', '12.345', 'Purchase Price must be a number of 0 or more, with at most 2 decimals.'],
    ['Purchase Price', 'abc', 'Purchase Price must be a number of 0 or more, with at most 2 decimals.'],
    ['Minimum Stock', '-3', 'Minimum Stock must be a whole number of 0 or more.'],
    ['Minimum Stock', '1.5', 'Minimum Stock must be a whole number of 0 or more.'],
  ])('does not save %s of %p', async (label, value, message) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillRequiredFields(user, { except: label })
    await fill(user, label, value)
    await save(user)

    expect(mockCreateProductWithInventory).not.toHaveBeenCalled()
    expect(Alert.alert).toHaveBeenCalledWith('Invalid Field', message)
  })

  it('saves a quantity, price and minimum stock of 0', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillRequiredFields(user, { except: 'Quantity Received' })
    await fill(user, 'Quantity Received', '0')
    await user.clear(screen.getByLabelText('Purchase Price'))
    await fill(user, 'Purchase Price', '0')
    await fill(user, 'Minimum Stock', '0')
    await save(user)

    // A minimum stock of 0 is kept as 0, unlike a blank one
    expect(mockCreateProductWithInventory).toHaveBeenCalledWith({
      ...REQUIRED_ONLY_INPUT,
      quantityReceived: 0,
      purchasePrice: 0,
      minimumStock: 0,
    })
  })

  it.each(['31/12/2027', '2027-02-30'])('does not save an expiry date of %p', async (expiryDate) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillRequiredFields(user)
    await fill(user, 'Expiry Date', expiryDate)
    await save(user)

    expect(mockCreateProductWithInventory).not.toHaveBeenCalled()
    expect(Alert.alert).toHaveBeenCalledWith('Invalid Field', 'Expiry Date must be a real date written as YYYY-MM-DD.')
  })

  it('saves an expiry date in the past, as there is no rule against it', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillRequiredFields(user)
    await fill(user, 'Expiry Date', '2020-01-31')
    await save(user)

    expect(mockCreateProductWithInventory).toHaveBeenCalledWith({ ...REQUIRED_ONLY_INPUT, expiryDate: '2020-01-31' })
  })

  it('shows a fixed message when the save fails, keeps the form filled in and lets you save again', async () => {
    const saveError = new Error('duplicate key value violates unique constraint "product_sku_uidx"')
    mockCreateProductWithInventory.mockRejectedValueOnce(saveError)
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillRequiredFields(user)
    await save(user)

    // The user gets a fixed message and the database's own text only goes to the console
    expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to save item. Please try again.')
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), saveError)
    expect(navigation.goBack).not.toHaveBeenCalled()
    expect(screen.getByLabelText('SKU').props.value).toBe('PAN-500')

    // Saving again works, e.g. once the SKU has been fixed
    await save(user)
    expect(mockCreateProductWithInventory).toHaveBeenCalledTimes(2)
    expect(navigation.goBack).toHaveBeenCalledTimes(1)
  })

  it('offers the existing product categories, trimmed, merged and A to Z, and No category saves none', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    expect(await optionsOf(user, 'Category')).toEqual(['No category', 'Analgesics', 'Antiseptics', 'Cardiology'])

    // Picking a category and then No category saves no category, never the word "Uncategorised"
    await fillRequiredFields(user)
    await fill(user, 'Category', 'Antiseptics')
    await fill(user, 'Category', 'No category')
    await save(user)
    expect(mockCreateProductWithInventory).toHaveBeenLastCalledWith(REQUIRED_ONLY_INPUT)

    await fill(user, 'Category', 'Antiseptics')
    await save(user)
    expect(mockCreateProductWithInventory).toHaveBeenLastCalledWith({ ...REQUIRED_ONLY_INPUT, category: 'Antiseptics' })
  })
})
/*
Jest. 2026. Globals. [Online]. Available at: https://jestjs.io/docs/api [Accessed 2 October 2026].
Jest. 2026. Mock Functions. [Online]. Available at: https://jestjs.io/docs/mock-function-api [Accessed 2 October 2026].
Jest. 2026. Timer Mocks. [Online]. Available at: https://jestjs.io/docs/timer-mocks [Accessed 2 October 2026].
Callstack. n.d. Queries. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api/queries [Accessed 2 October 2026].
Callstack. n.d. User Event interactions. [Online]. Available at: https://oss.callstack.com/react-native-testing-library/12.x/docs/api/events/user-event [Accessed 2 October 2026].
*/