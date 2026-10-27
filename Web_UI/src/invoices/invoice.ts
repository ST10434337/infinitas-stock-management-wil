import type { GetInvoiceByIdData } from "@dataconnect/generated";

export type InvoiceDetail = NonNullable<GetInvoiceByIdData["invoice"]>;
export const NOT_RECORDED = "Not recorded";
export const invoiceStatuses = ["DRAFT", "PENDING", "PAID", "OVERDUE", "CANCELLED"] as const;

export const recordedText = (value?: string | null) => value?.trim() || NOT_RECORDED;

// Invoice lines identify products; the linked order identifies the stock supplied.
// Keep each order line together so serials and expiry dates cannot get mixed up.
export function invoiceStockDetails(invoice: InvoiceDetail, productId: string) {
  const lines = invoice.order?.items.filter(item => item.batch.product.id === productId) ?? [];
  return lines.length ? lines.map(({ batch, quantity }) => ({
    id: batch.id,
    quantity,
    serialNumber: recordedText(batch.serialNumber),
    expiryDate: batch.expiryDate?.trim() ? formatInvoiceDate(batch.expiryDate) : NOT_RECORDED,
  })) : [{ id: "unrecorded", quantity: null, serialNumber: NOT_RECORDED, expiryDate: NOT_RECORDED }];
}

export const formatMoney = (value: number) => `R ${value.toLocaleString("en-ZA", {
  minimumFractionDigits: 2, maximumFractionDigits: 2,
}).replace(/[\u00a0\u202f]/g, " ")}`;

// Due dates are date-only values; format their calendar parts without timezone shifts.
export function formatInvoiceDate(value?: string | null) {
  if (!value) return "Not set";
  const [year, month, day] = value.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

export const statusLabel = (status: string) => status.charAt(0) + status.slice(1).toLowerCase();
