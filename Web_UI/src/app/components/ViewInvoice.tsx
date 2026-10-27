import { useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Download, Edit2, FileText } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getInvoiceById, getInvoiceByIdRef, listInvoices, listInvoicesRef } from "@dataconnect/generated";
import { useGetInvoiceById } from "@dataconnect/generated/react";
import { QueryFetchPolicy } from "firebase/data-connect";
import { can, PERMISSIONS, useRole } from "../access";
import { formatInvoiceDate, formatMoney, invoiceStockDetails, recordedText, statusLabel } from "../../invoices/invoice";
import { downloadInvoicePdf } from "../../invoices/downloadInvoicePdf";
import EditInvoiceDialog from "./EditInvoiceDialog";

export default function ViewInvoice() {
  const { id = "" } = useParams();
  const canManage = can(PERMISSIONS.manageInvoices, useRole());
  const queryClient = useQueryClient();
  const { data, isLoading, error, refetch } = useGetInvoiceById({ id });
  const [editing, setEditing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [message, setMessage] = useState("");
  const invoice = data?.invoice;
  const back = <Link to="/invoices" className="inline-flex items-center gap-2 text-sm text-blue-700"><ArrowLeft size={16} />Back to Invoices</Link>;

  async function refresh() {
    try {
      const result = await getInvoiceById({ id }, { fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      queryClient.setQueriesData({ queryKey: [getInvoiceByIdRef.operationName, { id }] }, result.data);
      await refetch();
      const list = await listInvoices({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      queryClient.setQueriesData({ queryKey: [listInvoicesRef.operationName] }, list.data);
    } catch {
      await queryClient.invalidateQueries({ queryKey: [listInvoicesRef.operationName], refetchType: "none" });
      setMessage("Invoice saved, but the latest details could not be refreshed. Reload the page before downloading.");
    }
  }

  async function download() {
    if (downloading) return;
    setDownloading(true);
    setMessage("");
    try { await downloadInvoicePdf(id); }
    catch { setMessage("Could not download the invoice PDF. Please try again."); }
    finally { setDownloading(false); }
  }

  if (isLoading) return <div className="p-6 space-y-4">{back}<p>Loading invoice...</p></div>;
  if (error) return <div className="p-6 space-y-4">{back}<p role="alert" className="text-red-700">Could not load the invoice. Please try again.</p><button onClick={() => refetch()} className="text-blue-700">Retry</button></div>;
  if (!invoice) return <div className="p-6 space-y-4">{back}<p>Invoice not found.</p></div>;

  return (
    <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
      {back}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 rounded-xl text-blue-700"><FileText size={24} /></div>
          <div><h1 className="text-xl font-semibold text-slate-900">Invoice {invoice.invoiceNumber}</h1><p className="text-sm text-slate-500">Invoice details and payment status</p></div>
        </div>
        <div className="flex gap-2">
          {canManage && <button onClick={() => setEditing(true)} className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white"><Edit2 size={16} />Edit Invoice</button>}
          <button onClick={download} disabled={downloading} className="flex items-center gap-2 px-4 py-2 bg-blue-700 text-white rounded-lg text-sm disabled:opacity-50"><Download size={16} />{downloading ? "Preparing PDF..." : "Download PDF"}</button>
        </div>
      </div>
      {message && <p role="alert" className="p-3 bg-amber-50 text-amber-900 rounded-lg text-sm">{message}</p>}
      <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 p-5 bg-white border border-slate-200 rounded-xl text-sm">
        {[
          ["Status", statusLabel(invoice.status)], ["Hospital", invoice.hospital.name],
          ["Order number", invoice.order?.orderNumber ?? ""], ["Invoice date", formatInvoiceDate(invoice.createdAt)],
          ["Due date", formatInvoiceDate(invoice.dueDate)], ["Created by", `${invoice.createdBy.firstName} ${invoice.createdBy.lastName}`],
        ].map(([label, value]) => <div key={label}><dt className="text-slate-500 mb-1">{label}</dt><dd className="font-medium text-slate-900 whitespace-pre-wrap">{value}</dd></div>)}
      </dl>
      <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500"><tr>{["Product", "QTY", "Unit price", "Line total"].map((label, index) => <th key={label} className={`px-5 py-3 font-semibold ${index ? "text-right" : "text-left"}`}>{label}</th>)}</tr></thead>
          <tbody>{invoice.items.map((item) => <tr key={item.product.id} className="border-t border-slate-100 align-top">
            <td className="px-5 py-4 min-w-72"><p className="font-semibold text-slate-900">{item.product.name}</p><p className="text-xs text-slate-500 mt-1">SKU: {item.product.sku}</p>
              <dl className="mt-3 text-xs text-slate-500"><dt className="inline">NAPPI code: </dt><dd className="inline">{recordedText(item.product.nappiCode)}</dd></dl>
              {invoiceStockDetails(invoice, item.product.id).map((stock, index, details) => <div key={stock.id} className="mt-2 text-xs text-slate-500">
                {details.length > 1 && <p className="font-medium mb-1">Linked order stock {index + 1} (QTY: {stock.quantity})</p>}
                <dl className="grid sm:grid-cols-2 gap-x-5 gap-y-1">{[
                  ["Serial number", stock.serialNumber], ["Expiry date", stock.expiryDate],
                ].map(([label, value]) => <div key={label}><dt className="inline">{label}: </dt><dd className="inline">{value}</dd></div>)}</dl>
              </div>)}
            </td>
            <td className="px-5 py-4 text-right">{item.quantity}</td><td className="px-5 py-4 text-right whitespace-nowrap">{formatMoney(item.unitPrice)}</td><td className="px-5 py-4 text-right whitespace-nowrap font-medium">{formatMoney(item.quantity * item.unitPrice)}</td>
          </tr>)}</tbody>
        </table>
        {!invoice.items.length && <p className="p-5 text-slate-500">No line items recorded.</p>}
      </div>
      <dl className="bg-white border border-slate-200 rounded-xl p-5 sm:ml-auto sm:w-96 text-sm space-y-3">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(invoice.subtotal)}</dd></div>
        <div className="flex justify-between"><dt>VAT amount</dt><dd>{formatMoney(invoice.tax)}</dd></div>
        <div className="flex justify-between border-t border-slate-200 pt-3 text-blue-800 font-bold"><dt>Authoritative total</dt><dd>{formatMoney(invoice.total)}</dd></div>
      </dl>
      {editing && canManage && <EditInvoiceDialog invoice={invoice} onClose={() => setEditing(false)} onSaved={refresh} />}
    </div>
  );
}
