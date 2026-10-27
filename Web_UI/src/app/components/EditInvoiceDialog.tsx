import { useState } from "react";
import { useUpdateInvoice } from "@dataconnect/generated/react";
import { InvoiceStatus } from "@dataconnect/generated";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import { invoiceStatuses } from "../../invoices/invoice";

type Props = {
  invoice: { id: string; invoiceNumber: string; status: InvoiceStatus; dueDate?: string | null };
  onClose: () => void;
  onSaved: () => Promise<void>;
};

export default function EditInvoiceDialog({ invoice, onClose, onSaved }: Props) {
  const [status, setStatus] = useState(invoice.status);
  const [dueDate, setDueDate] = useState(invoice.dueDate?.slice(0, 10) ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { mutateAsync: updateInvoice } = useUpdateInvoice();
  const inputClass = "w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-900";

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const result = await updateInvoice({ id: invoice.id, status, dueDate: dueDate || null });
      if (!result.invoice_update) throw new Error("The invoice no longer exists.");
    } catch (err) {
      console.error("Failed to update invoice:", err);
      setError("Could not save the invoice. Please try again.");
      setSaving(false);
      return;
    }
    // Saving and refreshing are separate: a failed refresh must not invite a duplicate save.
    onClose();
    await onSaved();
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !saving) onClose(); }}>
      <DialogContent className="bg-white sm:max-w-md">
        <DialogTitle>Edit Invoice {invoice.invoiceNumber}</DialogTitle>
        <DialogDescription>Update invoice status and due date</DialogDescription>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label htmlFor="edit-invoice-status" className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
            <select id="edit-invoice-status" value={status} onChange={(e) => setStatus(e.target.value as InvoiceStatus)} disabled={saving} className={inputClass}>
              {invoiceStatuses.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="edit-invoice-due-date" className="block text-xs font-semibold text-slate-500 mb-1">Due Date</label>
            <input id="edit-invoice-due-date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} disabled={saving} className={inputClass} />
          </div>
          {error && <p role="alert" className="p-3 bg-red-50 rounded-lg text-sm text-red-700">{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} disabled={saving} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm disabled:opacity-50">{saving ? "Saving..." : "Save Changes"}</button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
