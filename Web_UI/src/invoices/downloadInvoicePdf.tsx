import { getInvoiceById } from "@dataconnect/generated";
import { QueryFetchPolicy } from "firebase/data-connect";

// PDF blob generation follows React-pdf (n.d.)
export async function downloadInvoicePdf(id: string) {
  // Always download saved, current data, including when called from an older list.
  const { data } = await getInvoiceById({ id }, { fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
  if (!data.invoice) throw new Error("Invoice not found.");
  const [{ pdf }, { default: InvoicePdf }] = await Promise.all([
    import("@react-pdf/renderer"), import("./InvoicePdf"),
  ]);
  const blob = await pdf(<InvoicePdf invoice={data.invoice} />).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const number = data.invoice.invoiceNumber.replace(/[^a-zA-Z0-9_-]/g, "-");
  link.href = url;
  link.download = `Invoice-${number || id}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Allow the browser to start reading the blob before releasing it.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
// React-pdf. n.d. On the fly rendering. [online]. Available at: <[https://react-pdf.org/docs/v4/advanced/on-the-fly-rendering](https://react-pdf.org/docs/v4/advanced/on-the-fly-rendering)> [Accessed 27 October 2026].
