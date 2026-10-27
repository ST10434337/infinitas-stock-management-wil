import type { GetQuoteByIdData } from "@dataconnect/generated";

export type QuotationDetail = NonNullable<GetQuoteByIdData["quote"]>;
export const quotationNumber = (quote: { id: string; quoteNumber?: string | null }) => quote.quoteNumber?.trim() || `Quote ${quote.id.slice(0, 8)}`;
export const quotationStatus = (value: string) => value.charAt(0) + value.slice(1).toLowerCase();
export const quotationMoney = (value: number) => `R ${value.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/[\u00a0\u202f]/g, " ")}`;
export function quotationDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}
export const suggestQuotationNumber = () => `QUO-${new Date().getFullYear()}-${(globalThis.crypto?.randomUUID?.().slice(0, 8) ?? Math.random().toString(16).slice(2, 10)).toUpperCase()}`;

type CostProduct = {
  landedCost?: number | null;
  productBatches?: { landedCost?: number | null; purchasePrice: number; supplier: { currency?: string | null } }[];
};
const validCost = (value: number | null | undefined): value is number => value != null && Number.isFinite(value) && value >= 0;

// Use a recorded rand cost, without selecting an arbitrary batch or treating missing cost as zero.
export function suggestedQuotationPrice(product?: CostProduct) {
  if (!product) return null;
  if (validCost(product.landedCost)) return product.landedCost;
  const costs = (product.productBatches ?? []).map(batch => {
    if (validCost(batch.landedCost)) return batch.landedCost;
    return batch.supplier.currency?.trim().toUpperCase() === "ZAR" && validCost(batch.purchasePrice) ? batch.purchasePrice : null;
  });
  return costs.length && costs.every(cost => validCost(cost) && cost === costs[0]) ? costs[0] : null;
}
