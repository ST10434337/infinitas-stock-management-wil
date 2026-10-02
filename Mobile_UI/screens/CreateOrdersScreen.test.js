import { Alert } from 'react-native'
import { act, screen, userEvent, waitFor, within } from '@testing-library/react-native'
import CreateOrdersScreen from './CreateOrdersScreen'
import { createNavigation, renderWithProviders } from '../test/utils'

const HOSPITAL_ID = '7c1e9a3d-5b2f-4e8a-9d6c-1f3b5a7e9c01'
const ORDER_ID = '2a4c6e8f-0b1d-4f3a-8c5e-7a9b1d3f5e02'
const PANADO_BATCH_ID = '3b5d7f9a-1c2e-4a4b-9d6f-8b0c2e4a6f03'
const BETADINE_BATCH_ID = '5d7f9b1c-3e4a-4c6d-9f8b-0d2e4a6c8b05'
const MAIN_STORE = { id: '6e8a0c2d-4f5b-4d7e-8a9c-1e3f5b7d9c06', name: 'Main Store' }
const COLD_ROOM = { id: '7f9b1d3e-5a6c-4e8f-9b0d-2f4a6c8e0d07', name: 'Cold Room' }
const ORDER_NUMBER = 'ORD-2026-0042'
const STOCK_NOTE = `Mobile Order ${ORDER_NUMBER} decrement`

// Far from today either way, so the clock doesn't need setting
const IN_DATE = '2099-12-31'
const PAST_DATE = '2020-01-31'

// The hospital each test picks is listed second, so a form that always sent the first would be caught
const mockHospitals = [
  { id: '8a0c2e4f-6b7d-4f9a-8c1e-3a5b7d9f1e08', name: 'Groote Schuur Hospital' },
  { id: HOSPITAL_ID, name: 'Tygerberg Hospital' },
]

// What ListSalesReps returns: every user with the Sales Rep role, active or not
// The rep each test picks is listed second for the same reason
const mockSalesReps = [
  { id: 'rep-1', firstName: 'Thandi', lastName: 'Nkosi', email: 'thandi@example.com', username: null, active: true },
  { id: 'rep-2', firstName: 'Pieter', lastName: 'Botha', email: 'pieter@example.com', username: null, active: false },
  { id: 'rep-3', firstName: 'Sipho', lastName: 'Dlamini', email: 'sipho@example.com', username: null, active: true },
]

// What GetOrderFormData returns: products with their batches and the stock at each location
// panadoStock is the orderable Panado batch's stock at [Main Store, Cold Room]
function mockFormData(panadoStock = [3, 10]) {
  return {
    products: [
      {
        id: 'product-panado',
        name: 'Panado 500mg',
        nappiCode: '704522001',
        unit: 'box',
        productBatches: [
          {
            id: PANADO_BATCH_ID,
            batchNumber: 'B-PAN-01',
            lotNumber: 'LOT-PAN-01',
            purchasePrice: 20,
            landedCost: 25,
            status: 'AVAILABLE',
            expiryDate: IN_DATE,
            inventory: [
              { quantity: panadoStock[0], location: MAIN_STORE },
              { quantity: panadoStock[1], location: COLD_ROOM },
            ],
          },
          // Still AVAILABLE, but past its expiry date
          {
            id: 'batch-pan-old',
            batchNumber: 'B-PAN-OLD',
            lotNumber: 'LOT-PAN-OLD',
            purchasePrice: 18,
            landedCost: null,
            status: 'AVAILABLE',
            expiryDate: PAST_DATE,
            inventory: [{ quantity: 50, location: MAIN_STORE }],
          },
          {
            id: 'batch-pan-recalled',
            batchNumber: 'B-PAN-RC',
            lotNumber: 'LOT-PAN-RC',
            purchasePrice: 18,
            landedCost: null,
            status: 'RECALLED',
            expiryDate: IN_DATE,
            inventory: [{ quantity: 40, location: MAIN_STORE }],
          },
          // Usable, but none left
          {
            id: 'batch-pan-empty',
            batchNumber: 'B-PAN-EMPTY',
            lotNumber: 'LOT-PAN-EMPTY',
            purchasePrice: 18,
            landedCost: null,
            status: 'AVAILABLE',
            expiryDate: IN_DATE,
            inventory: [{ quantity: 0, location: MAIN_STORE }],
          },
        ],
      },
      {
        id: 'product-betadine',
        name: 'Betadine 100ml',
        nappiCode: null,
        unit: 'bottle',
        productBatches: [
          {
            id: BETADINE_BATCH_ID,
            batchNumber: 'B-BET-01',
            lotNumber: null,
            purchasePrice: 12.5,
            landedCost: null,
            status: 'AVAILABLE',
            expiryDate: null,
            inventory: [{ quantity: 20, location: MAIN_STORE }],
          },
        ],
      },
    ],
  }
}

// Stand-ins for the mutations' mutateAsync and for the reads made straight from the server, set in beforeEach
const mockCreateOrder = jest.fn()
const mockCreateOrderItem = jest.fn()
const mockTakeStockForOrder = jest.fn()
const mockGetOrderFormData = jest.fn()
const mockListOrders = jest.fn()

jest.mock('@dataconnect/generated/react', () => ({
  useListHospitals: () => ({ data: { hospitals: mockHospitals }, isLoading: false, error: null }),
  useListSalesReps: () => ({ data: { users: mockSalesReps } }),
  // What was loaded when the screen opened
  useGetOrderFormData: () => ({ data: mockFormData() }),
  useCreateOrder: () => ({ mutateAsync: (...args) => mockCreateOrder(...args) }),
  useCreateOrderItem: () => ({ mutateAsync: (...args) => mockCreateOrderItem(...args) }),
  useTakeStockForOrder: () => ({ mutateAsync: (...args) => mockTakeStockForOrder(...args) }),
}))

jest.mock('@dataconnect/generated', () => ({
  getOrderFormData: (...args) => mockGetOrderFormData(...args),
  listOrders: (...args) => mockListOrders(...args),
}))

// Jest can't load Firebase's ESM build, so only the one value the screen uses is supplied (Firebase, n.d.)
jest.mock('firebase/data-connect', () => ({ QueryFetchPolicy: { SERVER_ONLY: 'SERVER_ONLY' } }))

function textOf(element) {
  return [element.props.children].flat().join('')
}

// Opens a pop-up list and picks the option with this name
async function choose(user, label, option, index = 0) {
  await user.press(screen.getAllByRole('button', { name: label })[index])
  await user.press(screen.getByRole('button', { name: option }))
}

// Picks a batch on an order line by its lot number, or its batch number when it has no lot
function chooseBatch(user, lineIndex, lot) {
  return choose(user, 'Product Batch', new RegExp(`Lot: ${lot} `), lineIndex)
}

// Replaces what is in an order line's quantity box, which starts at 1
async function setQuantity(user, lineIndex, quantity) {
  const input = screen.getAllByLabelText('Quantity')[lineIndex]
  await user.clear(input)
  if (quantity) await user.paste(input, quantity)
}

async function fillOrderDetails(user, { except, orderNumber = ORDER_NUMBER } = {}) {
  if (except !== 'Hospital') await choose(user, 'Hospital', 'Tygerberg Hospital')
  // The order number starts filled in with a random one
  await user.clear(screen.getByLabelText('Order Number'))
  if (except !== 'Order Number') await user.paste(screen.getByLabelText('Order Number'), orderNumber)
  if (except !== 'Sales Representative') await choose(user, 'Sales Representative', 'Sipho Dlamini')
}

// Opens a pop-up list and reads each option's text (the only buttons without their own label), then closes it with the first option
async function optionsOf(user, label) {
  await user.press(screen.getByRole('button', { name: label }))
  const options = screen.getAllByRole('button').filter((button) => !button.props.accessibilityLabel)
  const texts = options.map((option) => within(option).getAllByText(/\w/).map(textOf).join('\n'))
  await user.press(options[0])
  return texts
}

// The amount beside a label in the order summary
function summaryValue(label) {
  const lines = screen.queryAllByText(/./).map(textOf)
  return lines[lines.indexOf(label) + 1]
}

function lineTexts(prefix) {
  return screen.queryAllByText(new RegExp(`^${prefix}: `)).map(textOf)
}

// Presses a button on the Alert with this title, as the user would on the device
async function pressAlertButton(title, text) {
  const [, , buttons] = Alert.alert.mock.calls.find(([alertTitle]) => alertTitle === title)
  await act(async () => buttons.find((button) => button.text === text).onPress?.())
}

function addLine(user) {
  return user.press(screen.getByText('Add Line'))
}

function save(user) {
  return user.press(screen.getByText('Save Order'))
}

let navigation

beforeEach(() => {
  // By default the stock read at save is the same as when the screen opened, and no order has the number yet
  mockGetOrderFormData.mockReset().mockResolvedValue({ data: mockFormData() })
  mockListOrders.mockReset().mockResolvedValue({ data: { orders: [] } })
  mockCreateOrder.mockReset().mockResolvedValue({ order_insert: { id: ORDER_ID } })
  mockCreateOrderItem.mockReset().mockResolvedValue({ orderItem_insert: { orderId: ORDER_ID } })
  mockTakeStockForOrder.mockReset().mockResolvedValue({ inventory_updateMany: 1 })
  // Each press waits a short real time by default, so the clock is faked and moved on by userEvent instead (advanceTimers below)
  jest.useFakeTimers()
  jest.spyOn(Alert, 'alert').mockImplementation(() => {})
  navigation = createNavigation()
  renderWithProviders(<CreateOrdersScreen navigation={navigation} />)
})

afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
})

describe('CreateOrdersScreen', () => {
  it('lists only the active sales reps, by first and last name', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    // Pieter Botha has the Sales Rep role but is no longer active
    expect(await optionsOf(user, 'Sales Representative')).toEqual(['Thandi Nkosi', 'Sipho Dlamini'])
  })

  it('offers only usable batches with stock left, with their stock added up across locations', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    // The expired, recalled and empty Panado batches are left out, and Panado's 3 + 10 show as 13
    expect(await optionsOf(user, 'Product Batch')).toEqual([
      'Panado 500mg\nLot: LOT-PAN-01 | Stock: 13 | R 25',
      // Betadine's batch has no lot number, so its batch number is shown instead
      'Betadine 100ml\nLot: B-BET-01 | Stock: 20 | R 12.5',
    ])
  })

  it("shows the chosen batch's unit price, stock and line subtotal, and the order totals", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    // Nothing to show until a batch is chosen
    expect(lineTexts('Unit Price')).toEqual([])

    await chooseBatch(user, 0, 'LOT-PAN-01')
    await setQuantity(user, 0, '4')
    await addLine(user)
    await chooseBatch(user, 1, 'B-BET-01')
    await setQuantity(user, 1, '6')

    // Panado is priced at its landed cost, Betadine has none so its purchase price is used
    // Panado's stock is added up across locations (3 + 10)
    expect(lineTexts('Unit Price')).toEqual(['Unit Price: R 25.00 | Stock: 13', 'Unit Price: R 12.50 | Stock: 20'])
    expect(lineTexts('Line Subtotal')).toEqual(['Line Subtotal: R 100.00', 'Line Subtotal: R 75.00'])
    // 100 + 75 = 175, plus 15% VAT
    expect(summaryValue('Subtotal')).toBe('R 175.00')
    expect(summaryValue('VAT (15%)')).toBe('R 26.25')
    expect(summaryValue('Total')).toBe('R 201.25')
  })

  it('saves the order, one item per batch and the stock location by location from the latest server stock, then goes back', async () => {
    // The Main Store had 3 Panado when the screen opened, but only 2 by the time the order is saved
    mockGetOrderFormData.mockResolvedValue({ data: mockFormData([2, 10]) })
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    // Spaces around the order number are not saved
    await fillOrderDetails(user, { orderNumber: `  ${ORDER_NUMBER} ` })
    await user.paste(screen.getByLabelText('Delivery Date'), '2026-10-15')
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await setQuantity(user, 0, '4')
    await addLine(user)
    await chooseBatch(user, 1, 'B-BET-01')
    await setQuantity(user, 1, '8')
    await save(user)

    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledTimes(1))
    // The duplicate and stock checks read straight from the server, not an earlier copy
    expect(mockListOrders).toHaveBeenCalledWith({ fetchPolicy: 'SERVER_ONLY' })
    expect(mockGetOrderFormData).toHaveBeenCalledWith({ fetchPolicy: 'SERVER_ONLY' })
    // 4 × 25 + 8 × 12.50 = 200, plus 15% VAT
    // The rep is saved by user id, with their name kept too for screens that only read the name
    expect(mockCreateOrder).toHaveBeenCalledTimes(1)
    expect(mockCreateOrder).toHaveBeenCalledWith({
      hospitalId: HOSPITAL_ID,
      orderNumber: ORDER_NUMBER,
      subtotal: 200,
      tax: 30,
      total: 230,
      salesRep: 'Sipho Dlamini',
      salesRepUserId: 'rep-3',
      deliveryDate: '2026-10-15',
    })
    expect(mockCreateOrderItem.mock.calls).toEqual([
      [{ orderId: ORDER_ID, batchId: PANADO_BATCH_ID, quantity: 4, unitPrice: 25 }],
      [{ orderId: ORDER_ID, batchId: BETADINE_BATCH_ID, quantity: 8, unitPrice: 12.5 }],
    ])
    // All 2 left in the Main Store, then the other 2 from the Cold Room
    expect(mockTakeStockForOrder.mock.calls).toEqual([
      [{ batchId: PANADO_BATCH_ID, locationId: MAIN_STORE.id, quantity: 2, notes: STOCK_NOTE }],
      [{ batchId: PANADO_BATCH_ID, locationId: COLD_ROOM.id, quantity: 2, notes: STOCK_NOTE }],
      [{ batchId: BETADINE_BATCH_ID, locationId: MAIN_STORE.id, quantity: 8, notes: STOCK_NOTE }],
    ])
    expect(Alert.alert).toHaveBeenCalledWith('Success', 'Order has been created successfully.')
  })

  it('saves a batch chosen on two lines as one order item with the quantities added together', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    // 4 + 5 = 9 Panado, and 13 are in stock (3 in the Main Store, 10 in the Cold Room)
    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await setQuantity(user, 0, '4')
    await addLine(user)
    await chooseBatch(user, 1, 'LOT-PAN-01')
    await setQuantity(user, 1, '5')
    await save(user)

    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledTimes(1))
    // An order can only hold each batch once
    expect(mockCreateOrderItem.mock.calls).toEqual([
      [{ orderId: ORDER_ID, batchId: PANADO_BATCH_ID, quantity: 9, unitPrice: 25 }],
    ])
    // And the stock is taken once for the combined 9, not separately for each line
    expect(mockTakeStockForOrder.mock.calls).toEqual([
      [{ batchId: PANADO_BATCH_ID, locationId: MAIN_STORE.id, quantity: 3, notes: STOCK_NOTE }],
      [{ batchId: PANADO_BATCH_ID, locationId: COLD_ROOM.id, quantity: 6, notes: STOCK_NOTE }],
    ])
  })

  it.each([
    ['the hospital', { except: 'Hospital' }, 'Please select a hospital.'],
    ['the sales representative', { except: 'Sales Representative' }, 'Please select a sales representative.'],
    ['the order number', { except: 'Order Number' }, 'Please enter an order number.'],
    // Spaces alone count as no order number, since they would be trimmed away
    ['an order number of only spaces', { orderNumber: '   ' }, 'Please enter an order number.'],
  ])('does not save without %s', async (_, details, message) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillOrderDetails(user, details)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await save(user)

    expect(Alert.alert).toHaveBeenCalledWith('Missing Information', message)
    // Stopped before anything was read or saved
    expect(mockListOrders).not.toHaveBeenCalled()
    expect(mockGetOrderFormData).not.toHaveBeenCalled()
    expect(mockCreateOrder).not.toHaveBeenCalled()
  })

  it('does not save when a line has no product batch', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    // A second line left empty, so every line is checked and not just the first
    await addLine(user)
    await save(user)

    expect(Alert.alert).toHaveBeenCalledWith('Missing Information', 'Please select a product batch for each line item.')
    expect(mockCreateOrder).not.toHaveBeenCalled()
  })

  it.each(['', '0', '-1', '2.5', 'abc'])('does not save a quantity of %p or count it in the totals', async (quantity) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await addLine(user)
    await chooseBatch(user, 1, 'B-BET-01')
    await setQuantity(user, 1, quantity)

    // Counted as nothing rather than turned into 1, so only the first line's 1 × 25 is in the totals
    expect(lineTexts('Line Subtotal')).toEqual(['Line Subtotal: R 25.00', 'Line Subtotal: R 0.00'])
    expect(summaryValue('Subtotal')).toBe('R 25.00')

    await save(user)

    expect(Alert.alert).toHaveBeenCalledWith('Invalid Information', 'Quantity on line 2 must be a whole number greater than 0.')
    expect(mockCreateOrder).not.toHaveBeenCalled()
  })

  it.each(['31/12/2026', '2026-02-30'])('does not save a delivery date of %p', async (deliveryDate) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillOrderDetails(user)
    await user.paste(screen.getByLabelText('Delivery Date'), deliveryDate)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await save(user)

    expect(Alert.alert).toHaveBeenCalledWith('Invalid Information', 'Delivery Date must be a real date written as YYYY-MM-DD.')
    expect(mockCreateOrder).not.toHaveBeenCalled()
  })

  it('saves without a delivery date when it is left blank', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await save(user)

    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledTimes(1))
    expect(mockCreateOrder.mock.calls[0][0].deliveryDate).toBeUndefined()
  })

  it('shows the stock problem and saves nothing when the latest stock is lower than the screen showed', async () => {
    // The screen shows 13 Panado, but only 3 are left when Save Order is pressed
    mockGetOrderFormData.mockResolvedValue({ data: mockFormData([1, 2]) })
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await setQuantity(user, 0, '4')
    await save(user)

    await waitFor(() =>
      expect(Alert.alert).toHaveBeenCalledWith(
        'Stock Problem',
        expect.stringContaining('Insufficient stock: Panado 500mg (batch B-PAN-01) has 3 available, but this order requires 4.'),
        expect.any(Array),
      ),
    )
    expect(mockCreateOrder).not.toHaveBeenCalled()

    // Cancelling the whole order saves nothing and leaves the form as it was
    await pressAlertButton('Stock Problem', 'Cancel Order')
    expect(mockCreateOrder).not.toHaveBeenCalled()
    expect(navigation.goBack).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Order Number').props.value).toBe(ORDER_NUMBER)
    expect(screen.getAllByLabelText('Quantity').map((input) => input.props.value)).toEqual(['4'])
  })

  it('saves only the remaining lines, with their own totals, when the batch with a stock problem is cancelled', async () => {
    // Only 3 Panado are left when Save Order is pressed, but Betadine has plenty
    mockGetOrderFormData.mockResolvedValue({ data: mockFormData([1, 2]) })
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await setQuantity(user, 0, '4')
    await addLine(user)
    await chooseBatch(user, 1, 'B-BET-01')
    await setQuantity(user, 1, '8')
    await save(user)
    await waitFor(() => expect(Alert.alert).toHaveBeenCalledWith('Stock Problem', expect.any(String), expect.any(Array)))
    await pressAlertButton('Stock Problem', 'Cancel Batch & Proceed')

    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledTimes(1))
    // Only Betadine is left: 8 × 12.50 = 100, plus 15% VAT, with nothing from the cancelled Panado line
    expect(mockCreateOrder).toHaveBeenCalledTimes(1)
    expect(mockCreateOrder).toHaveBeenCalledWith(expect.objectContaining({ subtotal: 100, tax: 15, total: 115 }))
    expect(mockCreateOrderItem.mock.calls).toEqual([
      [{ orderId: ORDER_ID, batchId: BETADINE_BATCH_ID, quantity: 8, unitPrice: 12.5 }],
    ])
    expect(mockTakeStockForOrder.mock.calls).toEqual([
      [{ batchId: BETADINE_BATCH_ID, locationId: MAIN_STORE.id, quantity: 8, notes: STOCK_NOTE }],
    ])
  })

  it('treats a batch on two lines as one stock problem when together they ask for more than is left, and cancels both lines', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    // 8 + 6 = 14 Panado, but only 13 are in stock
    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await setQuantity(user, 0, '8')
    await addLine(user)
    await chooseBatch(user, 1, 'LOT-PAN-01')
    await setQuantity(user, 1, '6')
    await addLine(user)
    await chooseBatch(user, 2, 'B-BET-01')
    await setQuantity(user, 2, '8')
    await save(user)

    await waitFor(() =>
      expect(Alert.alert).toHaveBeenCalledWith(
        'Stock Problem',
        expect.stringContaining('Insufficient stock: Panado 500mg (batch B-PAN-01) has 13 available, but this order requires 14.'),
        expect.any(Array),
      ),
    )
    expect(mockCreateOrder).not.toHaveBeenCalled()

    // Both Panado lines are one order item, so cancelling the batch removes both and only Betadine is saved
    await pressAlertButton('Stock Problem', 'Cancel Batch & Proceed')
    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledTimes(1))
    expect(screen.getAllByRole('button', { name: 'Product Batch' })).toHaveLength(1)
    expect(mockCreateOrderItem.mock.calls).toEqual([
      [{ orderId: ORDER_ID, batchId: BETADINE_BATCH_ID, quantity: 8, unitPrice: 12.5 }],
    ])
  })

  it('does not save an order number that already exists, and stays on the form as it was', async () => {
    // Order numbers are compared without case or surrounding spaces, so this counts as the same number
    mockListOrders.mockResolvedValue({ data: { orders: [{ orderNumber: 'ORD-2026-0001' }, { orderNumber: 'ord-2026-0042' }] } })
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillOrderDetails(user, { orderNumber: ` ${ORDER_NUMBER} ` })
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await save(user)

    await waitFor(() =>
      expect(Alert.alert).toHaveBeenCalledWith(
        'Duplicate Order Number',
        `Order ${ORDER_NUMBER} already exists. Check the orders list or use a different order number.`,
      ),
    )
    expect(mockCreateOrder).not.toHaveBeenCalled()
    // Unlike Web, the screen does not close itself a moment later
    act(() => jest.advanceTimersByTime(5000))
    expect(navigation.goBack).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Order Number').props.value).toBe(` ${ORDER_NUMBER} `)
  })

  it('shows a friendly message, keeps the form and lets you try again when the order cannot be created', async () => {
    const saveError = new Error('Failed to fetch')
    // Only the first attempt fails, so trying again succeeds
    mockCreateOrder.mockRejectedValueOnce(saveError)
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await save(user)

    // Nothing was saved, so the message says so, and the real error only goes to the console
    await waitFor(() => expect(Alert.alert).toHaveBeenCalledWith('Error', `Could not create order ${ORDER_NUMBER}. Please try again.`))
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), saveError)
    expect(JSON.stringify(Alert.alert.mock.calls)).not.toContain('Failed to fetch')
    expect(navigation.goBack).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Order Number').props.value).toBe(ORDER_NUMBER)

    await save(user)
    await waitFor(() => expect(navigation.goBack).toHaveBeenCalledTimes(1))
    expect(mockCreateOrder).toHaveBeenCalledTimes(2)
  })

  it('says the order was created but not fully completed when taking the stock fails afterwards', async () => {
    // e.g. another order took the last of the stock between the stock check and the save
    mockTakeStockForOrder.mockRejectedValue(new Error('Not enough stock left at this location.'))
    jest.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await save(user)

    await waitFor(() =>
      expect(Alert.alert).toHaveBeenCalledWith(
        'Error',
        `Order ${ORDER_NUMBER} was created, but it could not be fully completed for Panado 500mg. Check the order in the orders list.`,
      ),
    )
    // Success is only shown, and the screen only closed, once every step has worked
    expect(Alert.alert).not.toHaveBeenCalledWith('Success', expect.anything())
    expect(navigation.goBack).not.toHaveBeenCalled()
  })
})
// Firebase. n.d. Use generated web SDKs. [Online]. Available at: https://firebase.google.com/docs/sql-connect/web-sdk [Accessed 2 October 2026].