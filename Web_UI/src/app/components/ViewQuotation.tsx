import { useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Download, Edit2, FileText } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { QueryFetchPolicy } from "firebase/data-connect";
import { getQuoteById, getQuoteByIdRef, listQuotes, listQuotesRef } from "@dataconnect/generated";
import { useGetQuoteById } from "@dataconnect/generated/react";
import { can, PERMISSIONS, useRole } from "../access";
import { quotationDate, quotationMoney, quotationNumber, quotationStatus } from "../../quotations/quotation";
import { downloadQuotationPdf } from "../../quotations/downloadQuotationPdf";
import EditQuotationDialog from "./EditQuotationDialog";

export default function ViewQuotation() {
  const { id = "" } = useParams();
  const canManage = can(PERMISSIONS.manageQuotations, useRole());
  const queryClient = useQueryClient();
  const { data, isLoading, error, refetch } = useGetQuoteById({ id });
  const [editing, setEditing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [message, setMessage] = useState("");
  const quote = data?.quote;
  const back = <Link to="/quotations" className="inline-flex items-center gap-2 text-sm text-blue-700"><ArrowLeft size={16} />Back to Quotations</Link>;
  async function refresh() {
    try {
      const result = await getQuoteById({ id }, { fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      queryClient.setQueriesData({ queryKey: [getQuoteByIdRef.operationName, { id }] }, result.data);
      await refetch();
      const list = await listQuotes({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      queryClient.setQueriesData({ queryKey: [listQuotesRef.operationName] }, list.data);
    } catch { setMessage("Quotation saved, but the latest details could not be refreshed. Reload the page to see the changes."); }
  }
  async function download() {
    if (downloading) return;
    setDownloading(true); setMessage("");
    try { await downloadQuotationPdf(id); }
    catch { setMessage("Could not download the quotation PDF. Please try again."); }
    finally { setDownloading(false); }
  }
  if (isLoading) return <div className="p-6 space-y-4">{back}<p>Loading quotation...</p></div>;
  if (error) return <div className="p-6 space-y-4">{back}<p role="alert" className="text-red-700">Could not load the quotation. Please try again.</p><button onClick={() => refetch()} className="text-blue-700">Retry</button></div>;
  if (!quote) return <div className="p-6 space-y-4">{back}<p>Quotation not found.</p></div>;
  return <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
    {back}
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3"><div className="p-3 bg-blue-50 text-blue-700 rounded-xl"><FileText size={24} /></div>
        <div><h1 className="text-xl font-semibold text-slate-900">Quotation {quotationNumber(quote)}</h1><p className="text-sm text-slate-500">Quotation details and status</p></div></div>
      <div className="flex gap-2">
        {canManage && <button onClick={() => { setMessage(""); setEditing(true); }} className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white"><Edit2 size={16} />Edit Status</button>}
        <button onClick={download} disabled={downloading} className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 text-white rounded-lg text-sm disabled:opacity-50"><Download size={16} />{downloading ? "Preparing PDF..." : "Download PDF"}</button>
      </div>
    </div>
    {message && <p role="alert" className="p-3 rounded-lg bg-amber-50 text-amber-900 text-sm">{message}</p>}
    <dl className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 p-5 bg-white border border-slate-200 rounded-xl text-sm">
      {[["Status", quotationStatus(quote.status)], ["Hospital", quote.hospital.name], ["Quotation date", quotationDate(quote.createdAt)],
        ["Prepared by", `${quote.createdBy.firstName} ${quote.createdBy.lastName}`]].map(([label, value]) => <div key={label}><dt className="text-slate-500 mb-1">{label}</dt><dd className="font-medium text-slate-900">{value}</dd></div>)}
    </dl>
    <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-slate-500"><tr>{["Product", "QTY", "Unit price", "Line total"].map((label, index) => <th key={label} className={`px-5 py-3 font-semibold ${index ? "text-right" : "text-left"}`}>{label}</th>)}</tr></thead>
        <tbody>{quote.items.map(item => <tr key={item.product.id} className="border-t border-slate-100 align-top">
          <td className="px-5 py-4"><p className="font-semibold text-slate-900">{item.product.name}</p><p className="text-xs text-slate-500 mt-1">SKU: {item.product.sku}</p><p className="text-xs text-slate-500 mt-1">NAPPI code: {item.product.nappiCode?.trim() || "Not recorded"}</p></td>
          <td className="px-5 py-4 text-right">{item.quantity}</td><td className="px-5 py-4 text-right whitespace-nowrap">{quotationMoney(item.unitPrice)}</td><td className="px-5 py-4 text-right whitespace-nowrap font-medium">{quotationMoney(item.quantity * item.unitPrice)}</td>
        </tr>)}</tbody>
      </table>
      {!quote.items.length && <p className="p-5 text-slate-500">No line items recorded.</p>}
    </div>
    <dl className="bg-white border border-slate-200 rounded-xl p-5 sm:ml-auto sm:w-96 text-sm space-y-3">
      <div className="flex justify-between"><dt>Subtotal</dt><dd>{quotationMoney(quote.subtotal)}</dd></div>
      <div className="flex justify-between"><dt>VAT amount</dt><dd>{quotationMoney(quote.tax)}</dd></div>
      <div className="flex justify-between border-t border-slate-200 pt-3 text-blue-800 font-bold"><dt>Total</dt><dd>{quotationMoney(quote.total)}</dd></div>
    </dl>
    {editing && canManage && <EditQuotationDialog quote={quote} onClose={() => setEditing(false)} onSaved={refresh} />}
  </div>;
}
