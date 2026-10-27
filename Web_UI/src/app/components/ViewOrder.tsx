import { useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Edit2, ShoppingCart } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { QueryFetchPolicy } from "firebase/data-connect";
import { getOrderById, getOrderByIdRef, listOrders, listOrdersRef } from "@dataconnect/generated";
import { useGetOrderById } from "@dataconnect/generated/react";
import { can, PERMISSIONS, useRole } from "../access";
import EditOrderDialog from "./EditOrderDialog";

const recorded = (value?: string | null) => value?.trim() || "Not recorded";
const money = (value: number) => `R ${value.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// Date-only values are formatted without converting them between timezones.
function date(value?: string | null) {
  if (!value?.trim()) return "Not recorded";
  const [year, month, day] = value.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

export default function ViewOrder() {
  const { id = "" } = useParams();
  const canManage = can(PERMISSIONS.manageOrders, useRole());
  const queryClient = useQueryClient();
  const { data, isLoading, error, refetch } = useGetOrderById({ id });
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const order = data?.order;
  const back = <Link to="/orders" className="inline-flex items-center gap-2 text-sm text-blue-700"><ArrowLeft size={16} />Back to Orders</Link>;

  async function refresh() {
    try {
      const result = await getOrderById({ id }, { fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      queryClient.setQueriesData({ queryKey: [getOrderByIdRef.operationName, { id }] }, result.data);
      await refetch();
      const list = await listOrders({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      queryClient.setQueriesData({ queryKey: [listOrdersRef.operationName] }, list.data);
      setMessage("");
    } catch {
      setMessage("Order saved, but the latest details could not be refreshed. Reload the page to see the changes.");
    }
  }

  if (isLoading) return <div className="p-6 space-y-4">{back}<p>Loading order...</p></div>;
  if (error) return <div className="p-6 space-y-4">{back}<p role="alert" className="text-red-700">Could not load the order. Please try again.</p><button onClick={() => refetch()} className="text-blue-700">Retry</button></div>;
  if (!order) return <div className="p-6 space-y-4">{back}<p>Order not found.</p></div>;

  const creator = `${order.createdBy.firstName} ${order.createdBy.lastName}`.trim();
  const salesRep = order.salesRepUser ? `${order.salesRepUser.firstName} ${order.salesRepUser.lastName}` : order.salesRep || creator;
  return <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
    {back}
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-blue-50 text-blue-700 rounded-xl"><ShoppingCart size={24} /></div>
        <div><h1 className="text-xl font-semibold text-slate-900">Order {order.orderNumber}</h1><p className="text-sm text-slate-500">Order details and delivery status</p></div>
      </div>
      {canManage && <button onClick={() => { setMessage(""); setEditing(true); }} className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white"><Edit2 size={16} />Edit Order</button>}
    </div>
    {message && <p role="alert" className="p-3 rounded-lg bg-amber-50 text-amber-900 text-sm">{message}</p>}
    <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 p-5 bg-white border border-slate-200 rounded-xl text-sm">
      {[
        ["Status", order.status.charAt(0) + order.status.slice(1).toLowerCase()], ["Hospital", order.hospital.name],
        ["Order date", date(order.createdAt)], ["Delivery date", date(order.deliveryDate)],
        ["Sales representative", recorded(salesRep)], ["Created by", recorded(creator)],
      ].map(([label, value]) => <div key={label}><dt className="text-slate-500 mb-1">{label}</dt><dd className="font-medium text-slate-900">{value}</dd></div>)}
    </dl>
    <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-slate-500"><tr>{["Product", "QTY", "Unit price", "Line total"].map((label, index) => <th key={label} className={`px-5 py-3 font-semibold ${index ? "text-right" : "text-left"}`}>{label}</th>)}</tr></thead>
        <tbody>{order.items.map(item => <tr key={item.batch.id} className="border-t border-slate-100 align-top">
          <td className="px-5 py-4 min-w-72">
            <p className="font-semibold text-slate-900">{item.batch.product.name}</p>
            <dl className="mt-2 grid sm:grid-cols-2 gap-x-5 gap-y-1 text-xs text-slate-500">{[
              ["SKU", item.batch.product.sku], ["NAPPI code", recorded(item.batch.product.nappiCode)],
              ["Serial number", recorded(item.batch.serialNumber)], ["Expiry date", date(item.batch.expiryDate)],
            ].map(([label, value]) => <div key={label}><dt className="inline">{label}: </dt><dd className="inline">{value}</dd></div>)}</dl>
          </td>
          <td className="px-5 py-4 text-right">{item.quantity}</td>
          <td className="px-5 py-4 text-right whitespace-nowrap">{money(item.unitPrice)}</td>
          <td className="px-5 py-4 text-right whitespace-nowrap font-medium">{money(item.quantity * item.unitPrice)}</td>
        </tr>)}</tbody>
      </table>
      {!order.items.length && <p className="p-5 text-slate-500">No line items recorded.</p>}
    </div>
    <div className="grid lg:grid-cols-2 gap-5">
      <div className="p-5 bg-white border border-slate-200 rounded-xl text-sm"><h2 className="font-semibold text-slate-900 mb-2">Order notes</h2><p className="text-slate-600 whitespace-pre-wrap">{recorded(order.notes)}</p></div>
      <dl className="p-5 bg-white border border-slate-200 rounded-xl text-sm space-y-3">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
        <div className="flex justify-between"><dt>VAT amount</dt><dd>{money(order.tax)}</dd></div>
        <div className="flex justify-between border-t border-slate-200 pt-3 text-blue-800 font-bold"><dt>Total</dt><dd>{money(order.total)}</dd></div>
      </dl>
    </div>
    {editing && canManage && <EditOrderDialog order={{ ...order, salesRepUserId: order.salesRepUser?.id ?? null }} onClose={() => setEditing(false)} onSaved={refresh} />}
  </div>;
}
