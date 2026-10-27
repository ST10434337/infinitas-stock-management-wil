import { getQuoteById } from "@dataconnect/generated";
import { QueryFetchPolicy } from "firebase/data-connect";
import { quotationNumber } from "./quotation";

// PDF blob generation follows React-pdf (n.d)
export async function downloadQuotationPdf(id: string) {
  const { data } = await getQuoteById({ id }, { fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
  if (!data.quote) throw new Error("Quotation not found.");
  const [{ pdf }, { default: QuotationPdf }] = await Promise.all([import("@react-pdf/renderer"), import("./QuotationPdf")]);
  const blob = await pdf(<QuotationPdf quote={data.quote} />).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Quotation-${quotationNumber(data.quote).replace(/[^a-zA-Z0-9_-]/g, "-")}.pdf`;
  document.body.appendChild(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
// React-pdf. n.d. On the fly rendering. [online]. Available at: <[https://react-pdf.org/docs/v4/advanced/on-the-fly-rendering](https://react-pdf.org/docs/v4/advanced/on-the-fly-rendering)> [Accessed 27 October 2026].