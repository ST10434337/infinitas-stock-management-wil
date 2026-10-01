import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Save, Plus, Trash2, Info, AlertTriangle } from "lucide-react";

import {
  useGetOrderFormData,
  useCreateOrder,
  useCreateOrderItem,
  useTakeStockForOrder,
  useListOrders,
  useListSalesReps,
} from "@dataconnect/generated/react";

import type { GetOrderFormDataData } from "@dataconnect/generated";

import {
  combineOrderLines,
  isBatchUsable,
  validateOrderStock,
} from "../../services/stockService";

interface OrderItem {
  itemId: string;
  quantity: number;
}

interface StockIssue {
  itemId: string;
  batchId?: string;
  productName?: string;
  requested: number;
  available: number;
  reason: string;
}

const fmt = (v: number) =>
  `R ${v.toLocaleString("en-ZA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function CreateOrder() {
  const navigate = useNavigate();

  const [hospital, setHospital] = useState("");
  const [salesRepId, setSalesRepId] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [orderNumber, setOrderNumber] = useState(
    `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
  );

  const [orderItems, setOrderItems] = useState<OrderItem[]>([
    { itemId: "", quantity: 1 },
  ]);

  const [notes, setNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [stockIssues, setStockIssues] = useState<StockIssue[] | null>(null);

  const {
    data,
    refetch,
  } = useGetOrderFormData();

  const { refetch: refetchOrders } = useListOrders();

  // Users with the SALES_REP role, of whom only active ones can be picked
  const { data: salesRepsData } = useListSalesReps();
  const salesReps = (salesRepsData?.users ?? []).filter((rep) => rep.active);

  const { mutateAsync: createOrder } = useCreateOrder();
  const { mutateAsync: createOrderItem } = useCreateOrderItem();
  const { mutateAsync: takeStockForOrder } = useTakeStockForOrder();

  const queryData: GetOrderFormDataData | undefined = data;

  const hospitals = queryData?.hospitals ?? [];
  const products = queryData?.products ?? [];

  const inventoryData = products.flatMap((product) =>
    product.productBatches
      .filter((batch) => isBatchUsable(batch))
      .flatMap((batch) => {
        const quantity = batch.inventory.reduce(
          (total, inventory) => total + inventory.quantity,
          0
        );

        return {
          id: batch.id,
          name: product.name,
          nappiCode: product.nappiCode ?? "",
          unitPriceZAR:
            batch.landedCost ??
            batch.purchasePrice ??
            0,
          quantity,
          unit: product.unit ?? "",
          lotNumber:
            batch.lotNumber ??
            batch.batchNumber,
          inventoryLocations: batch.inventory,
        };
      })
  );

  const handleAddItem = () =>
    setOrderItems([
      ...orderItems,
      { itemId: "", quantity: 1 },
    ]);

  const handleRemoveItem = (index: number) =>
    setOrderItems(
      orderItems.filter((_, i) => i !== index)
    );

  const handleItemChange = (
    index: number,
    field: keyof OrderItem,
    value: string | number
  ) => {
    const updated = [...orderItems];

    updated[index] = {
      ...updated[index],
      [field]: value,
    };

    setOrderItems(updated);
  };

  const getItemPrice = (itemId: string) =>
    inventoryData.find(
      (product) => product.id === itemId
    )?.unitPriceZAR || 0;

  const calculateTotals = (items: OrderItem[]) => {
    const subtotal = items.reduce(
      (sum, item) =>
        sum +
        getItemPrice(item.itemId) *
          item.quantity,
      0
    );
    const vat = subtotal * 0.15;
    return { subtotal, vat, total: subtotal + vat };
  };

  const { subtotal, vat, total } = calculateTotals(orderItems);

  const processOrderCreation = async (itemsToProcess: OrderItem[]) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    setStockIssues(null);

    // Tracked so an error can say whether the order was saved and which product it stopped at
    let orderCreated = false;
    let currentProductName = "";

    try {
      // 1. Idempotency Check - Check if order with orderNumber already exists
      const ordersRes = await refetchOrders();
      const existing = ordersRes.data?.orders?.find(
        (o) => o.orderNumber?.toLowerCase() === orderNumber.trim().toLowerCase()
      );
      if (existing) {
        setErrorMessage(`Order ${orderNumber.trim()} has already been submitted and created.`);
        setIsSubmitting(false);
        setTimeout(() => navigate("/orders"), 2000);
        return;
      }

      // 2. Validate latest stock concurrently
      const refetchResult = await refetch();
      const latestProducts = refetchResult.data?.products || products;

      const validation = validateOrderStock(itemsToProcess, latestProducts);
      if (!validation.valid) {
        setStockIssues(validation.errors as StockIssue[]);
        setIsSubmitting(false);
        return;
      }

      // 3. Batch/Transaction order creation and stock decrements
      // Totals come from the lines being saved, which are fewer than the form's lines after one is cancelled
      const orderTotals = calculateTotals(itemsToProcess);
      // The rep is saved by user id, with their name kept beside it since some screens still only read the name
      const rep = salesReps.find((r) => r.id === salesRepId);
      const orderResult = await createOrder({
        hospitalId: hospital,
        orderNumber: orderNumber.trim(),
        subtotal: orderTotals.subtotal,
        tax: orderTotals.vat,
        total: orderTotals.total,
        salesRep: rep ? `${rep.firstName} ${rep.lastName}` : undefined,
        salesRepUserId: salesRepId || undefined,
        deliveryDate: deliveryDate || undefined,
        notes: notes || undefined,
      });

      const newOrderId = orderResult.order_insert.id;
      orderCreated = true;

      // An order can hold each batch only once, so lines for the same batch are saved as one
      for (const item of combineOrderLines(itemsToProcess)) {
        if (!item.itemId) continue;

        const productBatchInfo = inventoryData.find((p) => p.id === item.itemId);
        if (!productBatchInfo) continue;
        currentProductName = productBatchInfo.name;

        const unitPrice = productBatchInfo.unitPriceZAR;

        await createOrderItem({
          orderId: newOrderId,
          batchId: item.itemId,
          quantity: item.quantity,
          unitPrice,
        });

        // Split the line across locations using the stock just reloaded, not what was loaded when the page opened
        const latestInventory =
          latestProducts
            .flatMap((product) => product.productBatches)
            .find((batch) => batch.id === item.itemId)?.inventory ?? [];

        let remainingToDeduct = item.quantity;
        for (const invLocation of latestInventory) {
          if (remainingToDeduct <= 0) break;
          const currentQty = invLocation.quantity || 0;
          if (currentQty <= 0) continue;

          const deduct = Math.min(currentQty, remainingToDeduct);

          if (invLocation.location?.id) {
            // Reduces the stock and records the movement together, and fails if the location no longer has enough
            await takeStockForOrder({
              batchId: item.itemId,
              locationId: invLocation.location.id,
              quantity: deduct,
              notes: `Order ${orderNumber.trim()} decrement`,
            });
          }

          remainingToDeduct -= deduct;
        }
      }

      navigate("/orders");
    } catch (err) {
      // Log the real error, but only tell the user what happened, never the database's text
      console.error("Failed to create order:", err);
      const number = orderNumber.trim();
      setErrorMessage(
        orderCreated
          ? `Order ${number} was created, but it could not be fully completed for ${currentProductName}. Check the order in the orders list.`
          : `Could not create order ${number}. Please try again.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!hospital) {
      setErrorMessage("Please select a hospital.");
      return;
    }

    if (orderItems.length === 0 || orderItems.some((item) => !item.itemId)) {
      setErrorMessage("Please select a product batch for each line item.");
      return;
    }

    processOrderCreation(orderItems);
  };

  const handleCancelAffectedBatch = (failedItemId: string) => {
    const updated = orderItems.filter((i) => i.itemId !== failedItemId);
    setStockIssues(null);
    if (updated.length === 0) {
      setErrorMessage("All line items were cancelled. Order creation cancelled.");
      return;
    }
    setOrderItems(updated);
    processOrderCreation(updated);
  };

  const handleCancelEntireOrder = () => {
    setStockIssues(null);
    setErrorMessage("Order creation cancelled due to stock availability issues.");
  };

  const inputClass =
    "w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-900 bg-slate-50";

  const labelClass =
    "block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5";

  return (
    <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/orders" className="p-1.5 hover:bg-white border border-transparent hover:border-slate-200 rounded-lg transition-colors text-slate-500">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Create Hospital Order</h1>
          <p className="text-sm text-slate-500 mt-0.5">Create a new order for a South African hospital or medical facility</p>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-sm flex justify-between items-center">
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} className="text-red-500 font-bold hover:text-red-700">✕</button>
        </div>
      )}

      {/* Stock Issues Modal / Prompt */}
      {stockIssues && (
        <div className="p-5 bg-amber-50 border border-amber-300 rounded-xl space-y-4">
          <div className="flex items-center gap-2 text-amber-900 font-semibold text-base">
            <AlertTriangle className="text-amber-600" size={20} />
            Concurrent Stock Changes / Insufficient Stock Detected
          </div>
          <p className="text-sm text-amber-800">
            Stock availability changed during order placement or requested quantities exceed available stock:
          </p>
          <div className="space-y-2">
            {stockIssues.map((issue, idx) => (
              <div key={idx} className="p-3 bg-white rounded-lg border border-amber-200 text-sm flex justify-between items-center">
                <div>
                  <span className="font-semibold text-slate-900">{issue.productName || "Product"}</span>
                  <p className="text-xs text-slate-500">{issue.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCancelAffectedBatch(issue.itemId)}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors"
                >
                  Cancel this line item & Proceed
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={handleCancelEntireOrder}
              className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 bg-white hover:bg-slate-50 rounded-lg transition-colors"
            >
              Cancel Entire Order
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Order Information */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">Order Information</h3>
            </div>
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={labelClass}>Hospital / Medical Facility *</label>
                <select value={hospital} onChange={(e) => setHospital(e.target.value)} className={inputClass} required>
                  <option value="">Select hospital…</option>
                  {hospitals.map((hospital) => (
                    <option key={hospital.id} value={hospital.id}>
                      {hospital.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Order Number *</label>
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label className={labelClass}>Sales Representative *</label>
                <select value={salesRepId} onChange={(e) => setSalesRepId(e.target.value)} className={inputClass} required>
                  <option value="">Select sales rep…</option>
                  {/* Picked by name, but the order stores the rep's user id as well as their name */}
                  {salesReps.map((rep) => {
                    const name = `${rep.firstName} ${rep.lastName}`;
                    return (
                      <option key={rep.id} value={rep.id}>
                        {name}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label className={labelClass}>Required Delivery Date</label>
                <input type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} className={inputClass} />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Order Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="Special delivery instructions, urgency notes, etc."
                  className={`${inputClass} resize-none`}
                />
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Order Items</h3>
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white rounded-lg transition-colors"
                style={{ background: "var(--ih-blue)" }}
              >
                <Plus size={13} />
                Add Line
              </button>
            </div>
            <div className="p-5 space-y-3">
              {orderItems.map((item, index) => {
                const product = inventoryData.find((p) => p.id === item.itemId);
                const subtotalItem = (product?.unitPriceZAR || 0) * item.quantity;
                return (
                  <div key={index} className="p-4 border border-slate-200 rounded-xl bg-slate-50/50">
                    <div className="grid grid-cols-12 gap-3 items-end">
                      <div className="col-span-6">
                        <label className={labelClass}>Product Batch</label>
                        <select
                          value={item.itemId}
                          onChange={(e) => handleItemChange(index, "itemId", e.target.value)}
                          className={inputClass}
                          required
                        >
                          <option value="">Select product batch…</option>
                          {inventoryData.map((product) => (
                            <option key={product.id} value={product.id}>
                              {product.name} (Lot: {product.lotNumber}) - Available: {product.quantity}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className={labelClass}>Qty</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, "quantity", parseInt(e.target.value) || 1)}
                          className={inputClass}
                          required
                        />
                      </div>
                      <div className="col-span-3">
                        <label className={labelClass}>Subtotal</label>
                        <div className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-900">
                          {fmt(subtotalItem)}
                        </div>
                      </div>
                      <div className="col-span-1 flex justify-center">
                        {orderItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(index)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                    {product && (
                      <div className="mt-2 flex gap-3 text-xs text-slate-500">
                        <span>Unit: R {product.unitPriceZAR.toFixed(2)} ZAR</span>
                        <span>·</span>
                        <span>Available Stock: {product.quantity} {product.unit}</span>
                        <span>·</span>
                        <span>Lot: {product.lotNumber}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div>
          <div className="bg-white rounded-xl border border-slate-200 p-5 sticky top-6 space-y-5">
            <h3 className="text-sm font-semibold text-slate-900">Order Summary</h3>

            <div className="space-y-2.5">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Line Items</span>
                <span className="font-medium text-slate-900">{orderItems.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Subtotal</span>
                <span className="font-medium text-slate-900">{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">VAT (15%)</span>
                <span className="font-medium text-slate-900">{fmt(vat)}</span>
              </div>
              <div className="pt-3 border-t border-slate-200">
                <div className="flex justify-between">
                  <span className="text-sm font-semibold text-slate-900">Total (ZAR)</span>
                  <span className="text-lg font-bold text-slate-900">{fmt(total)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <Info size={13} className="text-blue-600 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-blue-800">VAT @ 15% as per SARS requirements for all B2B medical supply transactions.</p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white rounded-lg transition-colors disabled:opacity-50"
                style={{ background: "var(--ih-blue)" }}
              >
                <Save size={15} />
                {isSubmitting ? "Processing Order..." : "Create Order"}
              </button>
              <Link
                to="/orders"
                className="block w-full text-center py-2.5 px-4 text-sm font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
