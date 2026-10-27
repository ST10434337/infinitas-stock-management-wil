import { useState } from "react";
import { QuoteStatus } from "@dataconnect/generated";
import { useUpdateQuote } from "@dataconnect/generated/react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";
import { quotationNumber, quotationStatus } from "../../quotations/quotation";

type Props = {
  quote: { id: string; quoteNumber?: string | null; status: QuoteStatus };
  onClose: () => void;
  onSaved: () => Promise<void>;
};
export default function EditQuotationDialog({ quote, onClose, onSaved }: Props) {
  const [status, setStatus] = useState(quote.status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { mutateAsync: updateQuote } = useUpdateQuote();
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true); setError("");
    try {
      const result = await updateQuote({ id: quote.id, status });
      if (!result.quote_update) throw new Error("Quotation no longer exists.");
    } catch (err) {
      console.error("Failed to update quote:", err);
      setError("Could not update the quote. Please try again.");
      setSaving(false); return;
    }
    onClose();
    await onSaved();
  }
  return <Dialog open onOpenChange={open => { if (!open && !saving) onClose(); }}>
    <DialogContent className="bg-white sm:max-w-md">
      <DialogTitle>Edit {quotationNumber(quote)}</DialogTitle>
      <DialogDescription>Update the quotation's status</DialogDescription>
      <form onSubmit={save} className="space-y-4">
        <div><label htmlFor="edit-quote-status" className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
          <select id="edit-quote-status" value={status} onChange={e => setStatus(e.target.value as QuoteStatus)} disabled={saving} className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm">
            {Object.values(QuoteStatus).map(value => <option key={value} value={value}>{quotationStatus(value)}</option>)}
          </select></div>
        {error && <p role="alert" className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} disabled={saving} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Cancel</button>
          <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-700 text-white rounded-lg text-sm disabled:opacity-50">{saving ? "Saving..." : "Save Changes"}</button>
        </div>
      </form>
    </DialogContent>
  </Dialog>;
}
