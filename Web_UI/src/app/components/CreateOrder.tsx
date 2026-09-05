import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Save, Plus, Trash2, Info } from "lucide-react";

import {
  useGetOrderFormData,
} from "@dataconnect/generated/react";

import type {
  GetOrderFormDataData,
} from "@dataconnect/generated";

import  {isBatchUsable}  from "../../services/stockService";

interface OrderItem {
  itemId: string;
  quantity: number;
}

const fmt = (v: number) =>
  `R ${v.toLocaleString("en-ZA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function CreateOrder() {
  const navigate = useNavigate();

  const [hospital, setHospital] = useState("");
  const [salesRep, setSalesRep] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");

  const [orderItems, setOrderItems] = useState<OrderItem[]>([
    { itemId: "", quantity: 1 },
  ]);

  const [notes, setNotes] = useState("");

  const {
    data,
    isLoading,
    error,
  } = useGetOrderFormData();

  const queryData: GetOrderFormDataData | undefined = data;

  const hospitals = queryData?.hospitals ?? [];
  const products = queryData?.products ?? [];

  const inventoryData = products.flatMap((product) =>
    //product.productBatches.flatMap((batch) => {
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

  const subtotal = orderItems.reduce(
    (sum, item) =>
      sum +
      getItemPrice(item.itemId) *
        item.quantity,
    0
  );

  const vat = subtotal * 0.15;
  const total = subtotal + vat;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/orders");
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
                <label className={labelClass}>Sales Representative *</label>
                <select value={salesRep} onChange={(e) => setSalesRep(e.target.value)} className={inputClass} required>
                  <option value="">Select sales rep…</option>
                  <option>Sarah Johnson</option>
                  <option>Michael Chen</option>
                  <option>David Martinez</option>
                  <option>Emily Rodriguez</option>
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
                        <label className={labelClass}>Product</label>
                        <select
                          value={item.itemId}
                          onChange={(e) => handleItemChange(index, "itemId", e.target.value)}
                          className={inputClass}
                          required
                        >
                          <option value="">Select product…</option>
                          {inventoryData.map((product) => (
                            <option key={product.id} value={product.id}>
                              {product.name} (NAPPI: {product.nappiCode})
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
                        <span>Stock: {product.quantity} {product.unit}</span>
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
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white rounded-lg transition-colors"
                style={{ background: "var(--ih-blue)" }}
              >
                <Save size={15} />
                Create Order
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
