import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event' // (Testing Library. 2023)
import { Route, Routes } from 'react-router'
import { renderWithProviders } from '../../../test/utils'
import CreateOrder from './CreateOrder'

const HOSPITAL_ID = '7c1e9a3d-5b2f-4e8a-9d6c-1f3b5a7e9c01'
const ORDER_ID = '2a4c6e8f-0b1d-4f3a-8c5e-7a9b1d3f5e02'
const PANADO_BATCH_ID = '3b5d7f9a-1c2e-4a4b-9d6f-8b0c2e4a6f03'
const EXPIRED_PANADO_BATCH_ID = '4c6e8a0b-2d3f-4b5c-8e7a-9c1d3f5b7a04'
const BETADINE_BATCH_ID = '5d7f9b1c-3e4a-4c6d-9f8b-0d2e4a6c8b05'
const MAIN_STORE = { id: '6e8a0c2d-4f5b-4d7e-8a9c-1e3f5b7d9c06', name: 'Main Store' }
const COLD_ROOM = { id: '7f9b1d3e-5a6c-4e8f-9b0d-2f4a6c8e0d07', name: 'Cold Room' }
const ORDER_NUMBER = 'ORD-2026-0042'

// The order form's data: hospitals, and products with their batches and stock per location
// panadoStock is the Panado batch's stock at [Main Store, Cold Room]
function orderFormData(panadoStock: [number, number] = [3, 10]) {
  return {
    hospitals: [
      { id: '8a0c2e4f-6b7d-4f9a-8c1e-3a5b7d9f1e08', name: 'Groote Schuur Hospital' },
      { id: HOSPITAL_ID, name: 'Tygerberg Hospital' },
    ],
    products: [
      {
        id: '9b1d3f5a-7c8e-4a0b-9d2f-4b6c8e0a2f09',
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
            expiryDate: '2027-06-30',
            inventory: [
              { quantity: panadoStock[0], location: MAIN_STORE },
              { quantity: panadoStock[1], location: COLD_ROOM },
            ],
          },
          {
            id: EXPIRED_PANADO_BATCH_ID,
            batchNumber: 'B-PAN-OLD',
            lotNumber: 'LOT-PAN-OLD',
            purchasePrice: 18,
            landedCost: null,
            status: 'AVAILABLE',
            expiryDate: '2020-01-31',
            inventory: [{ quantity: 50, location: MAIN_STORE }],
          },
        ],
      },
      {
        id: '0c2e4a6b-8d9f-4b1c-8e3a-5c7d9f1b3a10',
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

// What ListSalesReps returns: every user with the SALES_REP role, active or not
const SALES_REPS = [
  { id: 'rep-1', firstName: 'Thandi', lastName: 'Nkosi', email: 'thandi@example.com', username: null, active: true },
  { id: 'rep-2', firstName: 'Pieter', lastName: 'Botha', email: 'pieter@example.com', username: null, active: false },
]

// Stand-ins for the queries' refetch and the mutations' mutateAsync
const mocks = vi.hoisted(() => ({
  refetchOrderFormData: vi.fn(),
  refetchOrders: vi.fn(),
  createOrder: vi.fn(),
  createOrderItem: vi.fn(),
  takeStockForOrder: vi.fn(),
}))

vi.mock('@dataconnect/generated/react', () => ({
  useGetOrderFormData: () => ({ data: orderFormData(), refetch: mocks.refetchOrderFormData }),
  useListOrders: () => ({ refetch: mocks.refetchOrders }),
  useListSalesReps: () => ({ data: { users: SALES_REPS } }),
  useCreateOrder: () => ({ mutateAsync: mocks.createOrder }),
  useCreateOrderItem: () => ({ mutateAsync: mocks.createOrderItem }),
  useTakeStockForOrder: () => ({ mutateAsync: mocks.takeStockForOrder }),
}))

// NOTE: The form's <label>s aren't linked to their inputs (no htmlFor/id), so getByLabelText
// can't find them. Find the visible label and take the field beside it instead
function field(label: string) {
  const input = screen.getByText(label).parentElement?.querySelector('input, select, textarea')
  if (!input) throw new Error(`No field found next to the label "${label}"`)
  return input as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
}

// Every order line has its own "Product Batch" and "Qty" fields, so pick the line by position
function lineField(label: 'Product Batch' | 'Qty', lineIndex: number) {
  const input = screen.getAllByText(label)[lineIndex]?.parentElement?.querySelector('input, select')
  if (!input) throw new Error(`No "${label}" field on line ${lineIndex + 1}`)
  return input as HTMLInputElement | HTMLSelectElement
}

// Fills the required order details, optionally leaving one of them empty (Testing Library. 2023)
async function fillOrderDetails(user: UserEvent, { except }: { except?: string } = {}) {
  if (except !== 'Hospital') {
    await user.selectOptions(field('Hospital / Medical Facility *'), 'Tygerberg Hospital')
  }
  // The order number starts filled in with a random one
  await user.clear(field('Order Number *'))
  if (except !== 'Order Number') await user.type(field('Order Number *'), ORDER_NUMBER)
  if (except !== 'Sales Representative') {
    await user.selectOptions(field('Sales Representative *'), 'Thandi Nkosi')
  }
}

async function chooseBatch(user: UserEvent, lineIndex: number, lot: string) { // (Testing Library. 2023)
  const select = lineField('Product Batch', lineIndex)
  await user.selectOptions(select, within(select).getByRole('option', { name: new RegExp(`Lot: ${lot}\\)`) }))
}

// The quantity box snaps back to 1 when cleared, so type over the 1 instead of clearing it
async function setQuantity(user: UserEvent, lineIndex: number, quantity: number) {
  const input = lineField('Qty', lineIndex)
  await user.type(input, String(quantity), { initialSelectionStart: 0, initialSelectionEnd: input.value.length })
}

// Panado shows 13 available when the page opens, but only 3 are left when Create Order is clicked
async function orderMoreThanIsLeft(user: UserEvent) {
  mocks.refetchOrderFormData.mockResolvedValue({ data: orderFormData([1, 2]) })
  await fillOrderDetails(user)
  await chooseBatch(user, 0, 'LOT-PAN-01')
  await setQuantity(user, 0, 4)
  await user.click(screen.getByRole('button', { name: 'Create Order' }))
}

// A stand-in list page, so the test can see where the form sends the user
function renderCreateOrder() {
  return renderWithProviders(
    <Routes>
      <Route path="/orders/create" element={<CreateOrder />} />
      <Route path="/orders" element={<h1>Orders list</h1>} />
    </Routes>,
    { initialEntries: ['/orders/create'] },
  )
}

beforeEach(() => {
  // By default the stock reloaded at submit is the same as when the page opened
  mocks.refetchOrderFormData.mockReset().mockResolvedValue({ data: orderFormData() })
  mocks.refetchOrders.mockReset().mockResolvedValue({ data: { orders: [] } })
  mocks.createOrder.mockReset().mockResolvedValue({ order_insert: { id: ORDER_ID } })
  mocks.createOrderItem.mockReset().mockResolvedValue({ orderItem_insert: { orderId: ORDER_ID } })
  mocks.takeStockForOrder.mockReset().mockResolvedValue({ inventory_updateMany: 1 })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('CreateOrder', () => {
  it('creates the order with its lines and totals, then returns to the orders list', async () => {
    // delay: null skips the pause between keystrokes, which makes typing slow
    // (Testing Library. 2023) (Testing Library. 2024)
    const user = userEvent.setup({ delay: null })
    renderCreateOrder()

    // Expired batches and inactive sales reps are not offered
    expect(screen.queryByRole('option', { name: /LOT-PAN-OLD/ })).toBeNull()
    expect(screen.queryByRole('option', { name: 'Pieter Botha' })).toBeNull()

    await fillOrderDetails(user)
    await user.type(field('Required Delivery Date'), '2026-10-15')
    await user.type(field('Order Notes'), 'Deliver to ward 3')
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await setQuantity(user, 0, 4)
    await user.click(screen.getByRole('button', { name: 'Add Line' }))
    // Betadine's batch has no lot number, so its batch number is shown instead
    await chooseBatch(user, 1, 'B-BET-01')
    await setQuantity(user, 1, 8)
    await user.click(screen.getByRole('button', { name: 'Create Order' }))

    // findByRole fails the test if the list page never appears (Testing Library. 2023)
    await screen.findByRole('heading', { name: 'Orders list' })

    // Panado is priced at its landed cost (25), Betadine has none so its purchase price (12.50) is used
    // 4 × 25 + 8 × 12.50 = 200, plus 15% VAT
    // The rep is saved by user id, with their name kept too for older screens that only read the name
    expect(mocks.createOrder).toHaveBeenCalledExactlyOnceWith({
      hospitalId: HOSPITAL_ID,
      orderNumber: ORDER_NUMBER,
      subtotal: 200,
      tax: 30,
      total: 230,
      salesRep: 'Thandi Nkosi',
      salesRepUserId: 'rep-1',
      deliveryDate: '2026-10-15',
      notes: 'Deliver to ward 3',
    })
    expect(mocks.createOrderItem.mock.calls).toEqual([
      [{ orderId: ORDER_ID, batchId: PANADO_BATCH_ID, quantity: 4, unitPrice: 25 }],
      [{ orderId: ORDER_ID, batchId: BETADINE_BATCH_ID, quantity: 8, unitPrice: 12.5 }],
    ])
  })

  it('takes the stock location by location, using the stock reloaded when Create Order is clicked', async () => {
    // The Main Store had 3 Panado when the page opened, but only 2 by the time the order is placed
    mocks.refetchOrderFormData.mockResolvedValue({ data: orderFormData([2, 10]) })
    const user = userEvent.setup({ delay: null })
    renderCreateOrder()

    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await setQuantity(user, 0, 4)
    await user.click(screen.getByRole('button', { name: 'Create Order' }))

    await screen.findByRole('heading', { name: 'Orders list' })

    // All 2 left in the Main Store, then the other 2 from the Cold Room
    expect(mocks.takeStockForOrder.mock.calls).toEqual([
      [{ batchId: PANADO_BATCH_ID, locationId: MAIN_STORE.id, quantity: 2, notes: `Order ${ORDER_NUMBER} decrement` }],
      [{ batchId: PANADO_BATCH_ID, locationId: COLD_ROOM.id, quantity: 2, notes: `Order ${ORDER_NUMBER} decrement` }],
    ])
  })

  it.each(['Hospital', 'Order Number', 'Sales Representative'])('does not save without the %s', async (missing) => {
    const user = userEvent.setup({ delay: null })
    renderCreateOrder()

    await fillOrderDetails(user, { except: missing })
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await user.click(screen.getByRole('button', { name: 'Create Order' }))

    expect(mocks.createOrder).not.toHaveBeenCalled()
    // Still says Create Order rather than Processing Order, so the save never started
    screen.getByRole('button', { name: 'Create Order' })
  })

  it('does not save when a line has no product batch', async () => {
    const user = userEvent.setup({ delay: null })
    renderCreateOrder()

    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    // A second line left empty, so every line is checked and not just the first
    await user.click(screen.getByRole('button', { name: 'Add Line' }))
    await user.click(screen.getByRole('button', { name: 'Create Order' }))

    expect(mocks.createOrder).not.toHaveBeenCalled()
    screen.getByRole('button', { name: 'Create Order' })
  })

  it('shows the stock problem and saves nothing when there is not enough stock left', async () => {
    const user = userEvent.setup({ delay: null })
    renderCreateOrder()

    await orderMoreThanIsLeft(user)

    await screen.findByText(
      'Insufficient stock: Panado 500mg (batch B-PAN-01) has 3 available, but this order requires 4.',
    )
    expect(mocks.createOrder).not.toHaveBeenCalled()
  })

  it('saves only the remaining lines, with their own totals, when a line with a stock problem is cancelled', async () => {
    // Only 3 Panado are left when Create Order is clicked, but Betadine has plenty
    mocks.refetchOrderFormData.mockResolvedValue({ data: orderFormData([1, 2]) })
    const user = userEvent.setup({ delay: null })
    renderCreateOrder()

    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await setQuantity(user, 0, 4)
    await user.click(screen.getByRole('button', { name: 'Add Line' }))
    await chooseBatch(user, 1, 'B-BET-01')
    await setQuantity(user, 1, 8)
    await user.click(screen.getByRole('button', { name: 'Create Order' }))
    await user.click(await screen.findByRole('button', { name: 'Cancel this line item & Proceed' }))

    await screen.findByRole('heading', { name: 'Orders list' })

    // Only Betadine is left: 8 × 12.50 = 100, plus 15% VAT, with nothing from the cancelled Panado line
    expect(mocks.createOrder).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ subtotal: 100, tax: 15, total: 115 }),
    )
    expect(mocks.createOrderItem.mock.calls).toEqual([
      [{ orderId: ORDER_ID, batchId: BETADINE_BATCH_ID, quantity: 8, unitPrice: 12.5 }],
    ])
    expect(mocks.takeStockForOrder.mock.calls).toEqual([
      [{ batchId: BETADINE_BATCH_ID, locationId: MAIN_STORE.id, quantity: 8, notes: `Order ${ORDER_NUMBER} decrement` }],
    ])
  })

  it('shows one stock problem for a batch on two lines that together ask for more than is left, and cancels both lines', async () => {
    const user = userEvent.setup({ delay: null })
    renderCreateOrder()

    // 8 + 6 = 14 Panado, but only 13 are in stock
    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await setQuantity(user, 0, 8)
    await user.click(screen.getByRole('button', { name: 'Add Line' }))
    await chooseBatch(user, 1, 'LOT-PAN-01')
    await setQuantity(user, 1, 6)
    await user.click(screen.getByRole('button', { name: 'Add Line' }))
    await chooseBatch(user, 2, 'B-BET-01')
    await setQuantity(user, 2, 8)
    await user.click(screen.getByRole('button', { name: 'Create Order' }))

    // One problem for the batch, not one per line
    await screen.findByText(
      'Insufficient stock: Panado 500mg (batch B-PAN-01) has 13 available, but this order requires 14.',
    )
    const cancelButtons = screen.getAllByRole('button', { name: 'Cancel this line item & Proceed' })
    expect(cancelButtons).toHaveLength(1)
    expect(mocks.createOrder).not.toHaveBeenCalled()

    // Both Panado lines are one order item, so cancelling removes both and only Betadine is saved
    await user.click(cancelButtons[0])
    await screen.findByRole('heading', { name: 'Orders list' })
    expect(mocks.createOrderItem.mock.calls).toEqual([
      [{ orderId: ORDER_ID, batchId: BETADINE_BATCH_ID, quantity: 8, unitPrice: 12.5 }],
    ])
  })

  it('saves a batch that is on two lines as one order line with the combined quantity', async () => {
    const user = userEvent.setup({ delay: null })
    renderCreateOrder()

    // 4 + 5 = 9 Panado, and 13 are in stock (3 in the Main Store, 10 in the Cold Room)
    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await setQuantity(user, 0, 4)
    await user.click(screen.getByRole('button', { name: 'Add Line' }))
    await chooseBatch(user, 1, 'LOT-PAN-01')
    await setQuantity(user, 1, 5)
    await user.click(screen.getByRole('button', { name: 'Create Order' }))

    await screen.findByRole('heading', { name: 'Orders list' })

    // An order can only hold each batch once, so the two lines are saved as one
    expect(mocks.createOrderItem.mock.calls).toEqual([
      [{ orderId: ORDER_ID, batchId: PANADO_BATCH_ID, quantity: 9, unitPrice: 25 }],
    ])
    // And the stock is taken once for the combined 9, not separately for each line
    expect(mocks.takeStockForOrder.mock.calls).toEqual([
      [{ batchId: PANADO_BATCH_ID, locationId: MAIN_STORE.id, quantity: 3, notes: `Order ${ORDER_NUMBER} decrement` }],
      [{ batchId: PANADO_BATCH_ID, locationId: COLD_ROOM.id, quantity: 6, notes: `Order ${ORDER_NUMBER} decrement` }],
    ])
  })

  it('saves nothing when the whole order is cancelled because of a stock problem', async () => {
    const user = userEvent.setup({ delay: null })
    renderCreateOrder()

    await orderMoreThanIsLeft(user)
    await user.click(await screen.findByRole('button', { name: 'Cancel Entire Order' }))

    await screen.findByText('Order creation cancelled due to stock availability issues.')
    expect(screen.queryByText(/Insufficient stock/)).toBeNull()
    expect(mocks.createOrder).not.toHaveBeenCalled()
    screen.getByRole('heading', { name: 'Create Hospital Order' })
  })

  it('does not save an order number that already exists, and returns to the orders list', async () => {
    // Order numbers are compared without case, so this counts as the same number
    mocks.refetchOrders.mockResolvedValue({ data: { orders: [{ orderNumber: 'ord-2026-0042' }] } })
    const user = userEvent.setup({ delay: null })
    renderCreateOrder()

    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await user.click(screen.getByRole('button', { name: 'Create Order' }))

    await screen.findByText(`Order ${ORDER_NUMBER} has already been submitted and created.`)
    expect(mocks.createOrder).not.toHaveBeenCalled()
    // The page sends the user to the orders list after 2 seconds
    await screen.findByRole('heading', { name: 'Orders list' }, { timeout: 3000 })
  })

  it('shows a clean error, keeps the form filled in and lets you try again when the order cannot be created', async () => {
    const saveError = new Error('Failed to fetch')
    // Only the first attempt fails, so trying again succeeds
    mocks.createOrder.mockRejectedValueOnce(saveError)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderCreateOrder()

    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await user.click(screen.getByRole('button', { name: 'Create Order' }))

    // Nothing was saved, so the message says so, and the real error only goes to the console
    await screen.findByText(`Could not create order ${ORDER_NUMBER}. Please try again.`)
    expect(screen.queryByText(/Failed to fetch/)).toBeNull()
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), saveError)
    expect(field('Order Number *').value).toBe(ORDER_NUMBER)

    await user.click(screen.getByRole('button', { name: 'Create Order' }))
    await screen.findByRole('heading', { name: 'Orders list' })
    expect(mocks.createOrder).toHaveBeenCalledTimes(2)
  })

  it('says the order was created but not fully completed when a step after creating it fails', async () => {
    // e.g. another order took the last of the stock between the stock check and the save
    mocks.takeStockForOrder.mockRejectedValue(new Error('Not enough stock left at this location.'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup({ delay: null })
    renderCreateOrder()

    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await user.click(screen.getByRole('button', { name: 'Create Order' }))

    // General enough to be true whether the order line or the stock step failed
    await screen.findByText(
      `Order ${ORDER_NUMBER} was created, but it could not be fully completed for Panado 500mg. Check the order in the orders list.`,
    )
    expect(screen.queryByText(/Not enough stock left/)).toBeNull()
    screen.getByRole('heading', { name: 'Create Hospital Order' })
  })

  it('only saves once when Create Order is double-clicked', async () => {
    const user = userEvent.setup({ delay: null })
    renderCreateOrder()

    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await user.dblClick(screen.getByRole('button', { name: 'Create Order' }))// (Testing Library. 2025)

    // Wait for the save to finish, so a second save would have had time to happen too
    await screen.findByRole('heading', { name: 'Orders list' })
    expect(mocks.createOrder).toHaveBeenCalledOnce()
    expect(mocks.createOrderItem).toHaveBeenCalledOnce()
  })

  it('returns to the orders list without saving when Cancel is clicked', async () => {
    const user = userEvent.setup({ delay: null })
    renderCreateOrder()

    // A complete order, so it would be saved if Cancel ever submitted it
    await fillOrderDetails(user)
    await chooseBatch(user, 0, 'LOT-PAN-01')
    await user.click(screen.getByRole('link', { name: 'Cancel' }))

    await screen.findByRole('heading', { name: 'Orders list' })
    expect(mocks.createOrder).not.toHaveBeenCalled()
  })
})
/*
Testing Library. 2023. Async Methods. [Online]. Available at: https://testing-library.com/docs/dom-testing-library/api-async/ [Accessed 2 October 2026].
Testing Library. 2023. Introduction. [Online]. Available at: https://testing-library.com/docs/user-event/intro/ [Accessed 2 October 2026].
Testing Library. 2023. Querying Within Elements. [Online]. Available at: https://testing-library.com/docs/dom-testing-library/api-within/ [Accessed 2 October 2026].
Testing Library. 2023. Setup. [Online]. Available at: https://testing-library.com/docs/user-event/setup/ [Accessed 2 October 2026].
Testing Library. 2023. Utility APIs. [Online]. Available at: https://testing-library.com/docs/user-event/utility/ [Accessed 2 October 2026].
Testing Library. 2024. Options. [Online]. Available at: https://testing-library.com/docs/user-event/options/ [Accessed 2 October 2026].
Testing Library. 2025. Convenience APIs. [Online]. Available at: https://testing-library.com/docs/user-event/convenience/ [Accessed 2 October 2026].
*/