import { Document, Image, Page, Text, View } from "@react-pdf/renderer";
import { createTw } from "@react-pdf/tailwind";
import { formatInvoiceDate, formatMoney, invoiceStockDetails, recordedText, statusLabel, type InvoiceDetail } from "./invoice";
import infinitasLogo from "../../assets/ihms_logo.png";

const tw = createTw({ fontFamily: { sans: ["Helvetica"] }, colors: { brand: "#b40000" } });

// PDF structure uses React PDF components (React-pdf, n.d)
export default function InvoicePdf({ invoice }: { invoice: InvoiceDetail }) {
  return (
    <Document title={`Invoice ${invoice.invoiceNumber}`} author="Infinitas Health">
      <Page size="A4" style={[tw("font-sans text-black"), { padding: 36, paddingBottom: 54, fontSize: 10 }]}>
        <View style={tw("flex-row items-center justify-between bg-black border-b-2 border-brand p-4 mb-5")}>
          <Image src={infinitasLogo} style={{ width: 240, height: 60, objectFit: "contain" }} />
          <View style={{ flexGrow: 1, alignItems: "flex-end", marginLeft: 16 }}>
            <Text style={tw("text-xl font-bold text-white")}>INVOICE</Text>
            <Text style={tw("text-xs text-white mt-2")}>{invoice.invoiceNumber}</Text>
            <Text style={tw("text-xs text-neutral-300 mt-2")}>{statusLabel(invoice.status)}</Text>
          </View>
        </View>
        <View style={tw("flex-row mb-6")}>
          <View style={{ width: "56%", paddingRight: 20 }}>
            <Text style={tw("text-xs text-neutral-500 mb-2")}>HOSPITAL</Text>
            <Text style={tw("font-bold")}>{invoice.hospital.name}</Text>
          </View>
          <View style={{ width: "44%", gap: 5 }}>
            <Text>Invoice date: {formatInvoiceDate(invoice.createdAt)}</Text>
            <Text>Due date: {formatInvoiceDate(invoice.dueDate)}</Text>
            <Text>Order number: {invoice.order?.orderNumber ?? ""}</Text>
          </View>
        </View>
        <View fixed style={[tw("flex-row bg-brand text-white py-2 px-2"), { fontSize: 9 }]}>
          <Text style={{ width: "49%" }}>PRODUCT</Text>
          <Text style={{ width: "9%", textAlign: "right" }}>QTY</Text>
          <Text style={{ width: "21%", textAlign: "right" }}>UNIT PRICE</Text>
          <Text style={{ width: "21%", textAlign: "right" }}>LINE TOTAL</Text>
        </View>
        {invoice.items.map((item, index) => (
          <View key={item.product.id} wrap={false} minPresenceAhead={index === invoice.items.length - 1 ? 120 : 0} style={tw("border-b border-neutral-200 py-3 px-2")}>
            <View style={tw("flex-row")}>
              <Text style={{ width: "49%", paddingRight: 8, fontFamily: "Helvetica-Bold" }}>{item.product.name}</Text>
              <Text style={{ width: "9%", textAlign: "right" }}>{item.quantity}</Text>
              <Text style={{ width: "21%", textAlign: "right" }}>{formatMoney(item.unitPrice)}</Text>
              <Text style={{ width: "21%", textAlign: "right" }}>{formatMoney(item.quantity * item.unitPrice)}</Text>
            </View>
            <View style={[tw("mt-2 text-neutral-500"), { fontSize: 8, gap: 3 }]}>
              <Text>NAPPI code: {recordedText(item.product.nappiCode)}</Text>
              {invoiceStockDetails(invoice, item.product.id).map((stock, index, details) => <View key={stock.id} style={{ gap: 3, marginTop: index ? 5 : 0 }}>
                {details.length > 1 && <Text style={{ fontFamily: "Helvetica-Bold" }}>Linked order stock {index + 1} (QTY: {stock.quantity})</Text>}
                <Text>Serial number: {stock.serialNumber}</Text>
                <Text>Expiry date: {stock.expiryDate}</Text>
              </View>)}
            </View>
          </View>
        ))}
        {!invoice.items.length && <Text style={tw("py-4 text-neutral-500")}>No line items recorded.</Text>}
        <View wrap={false} style={{ width: "48%", marginLeft: "auto", marginTop: 20 }}>
          <View style={tw("flex-row justify-between py-2")}><Text>Subtotal</Text><Text>{formatMoney(invoice.subtotal)}</Text></View>
          <View style={tw("flex-row justify-between py-2")}><Text>VAT amount</Text><Text>{formatMoney(invoice.tax)}</Text></View>
          <View style={tw("flex-row justify-between py-3 border-t-2 border-brand font-bold text-brand")}><Text>Authoritative total</Text><Text>{formatMoney(invoice.total)}</Text></View>
        </View>
        <Text fixed style={{ position: "absolute", bottom: 24, left: 36, right: 36, fontSize: 8, color: "#737373" }} render={({ pageNumber, totalPages }) => `${invoice.invoiceNumber}   |   Page ${pageNumber} of ${totalPages}`} />
      </Page>
    </Document>
  );
}
/*
React-pdf. n.d. Components. [online]. Available at: <https://react-pdf.org/docs/v4/components> [Accessed 27 October 2026].
 */