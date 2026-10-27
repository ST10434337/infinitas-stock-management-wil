import { useState } from "react";
import { OrderStatus } from "@dataconnect/generated";
import { useListSalesReps, useUpdateOrderDetails } from "@dataconnect/generated/react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";

type EditableOrder = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  salesRepUserId?: string | null;
  deliveryDate?: string | null;
  notes?: string | null;
};
type Props = { order: EditableOrder; onClose: () => void; onSaved: () => Promise<void> };
const label = (value: string) => value.charAt(0) + value.slice(1).toLowerCase();

export default function EditOrderDialog({ order, onClose, onSaved }: Props) {
  const [status, setStatus] = useState(order.status);
  const [repId, setRepId] = useState(order.salesRepUserId ?? "");
  const [deliveryDate, setDeliveryDate] = useState(order.deliveryDate ?? "");
  const [notes, setNotes] = useState(order.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { data } = useListSalesReps();
  const allReps = data?.users ?? [];
  const currentRep = allReps.find(rep => rep.id === order.salesRepUserId);
  const reps = [...(currentRep && !currentRep.active ? [currentRep] : []), ...allReps.filter(rep => rep.active)];
  const cancelled = order.status === OrderStatus.CANCELLED;
  // Cancellation and reopening require stock adjustments, so preserve the list's existing rules.
  const statuses = cancelled ? [OrderStatus.CANCELLED] : Object.values(OrderStatus).filter(value => value !== OrderStatus.CANCELLED);
  const { mutateAsync: updateOrderDetails } = useUpdateOrderDetails();
  const inputClass = "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-900";
  const labelClass = "block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1";

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const rep = allReps.find(item => item.id === repId);
      const result = await updateOrderDetails({
        id: order.id, status, salesRepUserId: repId,
        salesRep: rep ? `${rep.firstName} ${rep.lastName}` : undefined,
        deliveryDate: deliveryDate || null, notes: notes || null,
      });
      if (!result.order_update) throw new Error("Order no longer exists.");
    } catch (err) {
      console.error("Failed to update order:", err);
      setError("Could not update the order. Please try again.");
      setSaving(false);
      return;
    }
    onClose();
    await onSaved();
  }

  return <Dialog open onOpenChange={open => { if (!open && !saving) onClose(); }}>
    <DialogContent className="bg-white sm:max-w-md">
      <DialogTitle>Edit Order {order.orderNumber}</DialogTitle>
      <DialogDescription>Update the order's status, sales rep, delivery date and notes</DialogDescription>
      {error && <p role="alert" className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">{error}</p>}
      <form onSubmit={save} className="space-y-4">
        <div><label htmlFor="edit-order-status" className={labelClass}>Status</label>
          <select id="edit-order-status" value={status} onChange={e => setStatus(e.target.value as OrderStatus)} disabled={saving || cancelled} className={inputClass}>
            {statuses.map(value => <option key={value} value={value}>{label(value)}</option>)}
          </select></div>
        <div><label htmlFor="edit-order-rep" className={labelClass}>Sales Representative *</label>
          <select id="edit-order-rep" value={repId} onChange={e => setRepId(e.target.value)} disabled={saving} required className={inputClass}>
            <option value="">Select sales rep…</option>
            {reps.map(rep => <option key={rep.id} value={rep.id}>{rep.firstName} {rep.lastName}{!rep.active && " (inactive)"}</option>)}
          </select></div>
        <div><label htmlFor="edit-order-delivery" className={labelClass}>Delivery Date</label>
          <input id="edit-order-delivery" type="date" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} disabled={saving} className={inputClass} /></div>
        <div><label htmlFor="edit-order-notes" className={labelClass}>Order Notes</label>
          <textarea id="edit-order-notes" value={notes} onChange={e => setNotes(e.target.value)} disabled={saving} rows={2} className={`${inputClass} resize-none`} /></div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" disabled={saving} onClick={onClose} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Cancel</button>
          <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-700 text-white rounded-lg text-sm disabled:opacity-50">{saving ? "Saving..." : "Save Changes"}</button>
        </div>
      </form>
    </DialogContent>
  </Dialog>;
}
