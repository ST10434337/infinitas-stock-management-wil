import { isBatchUsable } from './stockService';

// Shared inventory rules for showing batch and inventory row details, so screens don't each repeat them

const UNCATEGORISED = 'Uncategorised';

// How each BatchStatus value is shown
const STATUS_LABELS = {
  AVAILABLE: 'Available',
  EXPIRED: 'Expired',
  RECALLED: 'Recalled',
  RESERVED: 'Reserved',
  DISPATCHED: 'Dispatched',
};

// A batch's own status wins, and only an AVAILABLE batch past its expiry date shows as Expired (same rule as the Web Valuation Report)
export function getBatchStatusLabel(batch, referenceDate = new Date()) {
  const status = String(batch?.status || '').toUpperCase();
  if (status === 'AVAILABLE' && !isBatchUsable(batch, referenceDate)) {
    return STATUS_LABELS.EXPIRED;
  }
  // An unknown status is shown as it is
  return STATUS_LABELS[status] ?? batch?.status ?? '';
}

// Status of one inventory row (a batch at a location), comparing the row with its product's minimum (per product low stock is a separate review)
export function getInventoryRowStatus(row, referenceDate = new Date()) {
  // Expired, Recalled, Reserved and Dispatched stock never gets a stock level, whatever its quantity
  const label = getBatchStatusLabel(row?.batch, referenceDate);
  if (label !== STATUS_LABELS.AVAILABLE) {
    return label;
  }

  // Only an in-date AVAILABLE batch gets a stock level
  const quantity = row?.quantity ?? 0;
  if (quantity === 0) return 'Out of Stock';
  if (quantity <= (row?.batch?.product?.minimumStock ?? 0)) return 'Low Stock';
  return 'In Stock';
}

// Products with no category, or a blank one, are grouped as Uncategorised (same rule as the Web Valuation Report and Dashboard)
export function getCategoryLabel(category) {
  return category?.trim() || UNCATEGORISED;
}
