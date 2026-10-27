import { Document, Image, Page, Text, View } from "@react-pdf/renderer";
import { createTw } from "@react-pdf/tailwind";
import infinitasLogo from "../../assets/ihms_logo.png";
import { quotationDate, quotationMoney, quotationNumber, quotationStatus, type QuotationDetail } from "./quotation";

const tw = createTw({ fontFamily: { sans: ["Helvetica"] }, colors: { brand: "#b40000" } });

// PDF structure uses React PDF components (React-pdf, n.d)
export default function QuotationPdf({ quote }: { quote: QuotationDetail }) {
  const number = quotationNumber(quote);
  return <Document title={`Quotation ${number}`} author="Infinitas Health">
    <Page size="A4" style={[tw("font-sans text-black"), { padding: 36, paddingBottom: 54, fontSize: 10 }]}>
      <View style={tw("flex-row items-center justify-between bg-black border-b-2 border-brand p-4 mb-5")}>
        <Image src={infinitasLogo} style={{ width: 240, height: 60, objectFit: "contain" }} />
        <View style={{ flexGrow: 1, alignItems: "flex-end", marginLeft: 16 }}>
          <Text style={tw("text-lg font-bold text-white")}>QUOTATION</Text>
          <Text style={tw("text-xs text-white mt-2")}>{number}</Text>
          <Text style={tw("text-xs text-neutral-300 mt-2")}>{quotationStatus(quote.status)}</Text>
        </View>
      </View>
      <View style={tw("flex-row mb-6")}>
        <View style={{ width: "56%", paddingRight: 20 }}>
          <Text style={tw("text-xs text-neutral-500 mb-2")}>HOSPITAL</Text>
          <Text style={tw("font-bold")}>{quote.hospital.name}</Text>
          <Text style={tw("mt-3 text-xs")}>Prepared by: {quote.createdBy.firstName} {quote.createdBy.lastName}</Text>
        </View>
        <View style={{ width: "44%" }}><Text>Quotation date: {quotationDate(quote.createdAt)}</Text></View>
      </View>
      <View fixed style={[tw("flex-row bg-brand text-white py-2 px-2"), { fontSize: 9 }]}>
        <Text style={{ width: "49%" }}>PRODUCT</Text><Text style={{ width: "9%", textAlign: "right" }}>QTY</Text>
        <Text style={{ width: "21%", textAlign: "right" }}>UNIT PRICE</Text><Text style={{ width: "21%", textAlign: "right" }}>LINE TOTAL</Text>
      </View>
      {quote.items.map(item => <View key={item.product.id} wrap={false} style={tw("flex-row border-b border-neutral-200 py-3 px-2")}>
        <View style={{ width: "49%", paddingRight: 8 }}>
          <Text style={{ fontFamily: "Helvetica-Bold" }}>{item.product.name}</Text>
          <Text style={[tw("mt-2 text-neutral-500"), { fontSize: 8 }]}>SKU: {item.product.sku}</Text>
          <Text style={[tw("mt-1 text-neutral-500"), { fontSize: 8 }]}>NAPPI code: {item.product.nappiCode?.trim() || "Not recorded"}</Text>
        </View>
        <Text style={{ width: "9%", textAlign: "right" }}>{item.quantity}</Text>
        <Text style={{ width: "21%", textAlign: "right" }}>{quotationMoney(item.unitPrice)}</Text>
        <Text style={{ width: "21%", textAlign: "right" }}>{quotationMoney(item.quantity * item.unitPrice)}</Text>
      </View>)}
      {!quote.items.length && <Text style={tw("py-4 text-neutral-500")}>No line items recorded.</Text>}
      <View wrap={false} style={{ width: "48%", marginLeft: "auto", marginTop: 20 }}>
        <View style={tw("flex-row justify-between py-2")}><Text>Subtotal</Text><Text>{quotationMoney(quote.subtotal)}</Text></View>
        <View style={tw("flex-row justify-between py-2")}><Text>VAT amount</Text><Text>{quotationMoney(quote.tax)}</Text></View>
        <View style={tw("flex-row justify-between py-3 border-t-2 border-brand font-bold text-brand")}><Text>Total</Text><Text>{quotationMoney(quote.total)}</Text></View>
      </View>
      <Text fixed style={{ position: "absolute", bottom: 24, left: 36, right: 36, fontSize: 8, color: "#737373" }} render={({ pageNumber, totalPages }) => `${number}   |   Page ${pageNumber} of ${totalPages}`} />
    </Page>
  </Document>;
}
/*
React-pdf. n.d. Components. [online]. Available at: <https://react-pdf.org/docs/v4/components> [Accessed 27 October 2026].
 */