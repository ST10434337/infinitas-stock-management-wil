import { createContext, useContext } from "react";

// The Data Connect operations behind them check the same roles, so hiding a control is never the only protection

export const ROLES = ["ADMIN", "MANAGER", "SALES_REP", "INVENTORY_CLERK", "SUPPLIER_COORDINATOR"];

const VIEW_SALES = ["ADMIN", "MANAGER", "SALES_REP"];
const MANAGE_SALES = ["ADMIN", "SALES_REP"];
const STOCK_CHANGES = ["ADMIN", "INVENTORY_CLERK"];

// Each registered screen, drawer or stack, and the roles that may open it
const SCREEN_ROLES = {
  Home: ROLES,
  Capture: STOCK_CHANGES,
  Inventory: ROLES,
  "View Inventory": ROLES,
  "Create Inventory": STOCK_CHANGES,
  Orders: VIEW_SALES,
  "Order Details": VIEW_SALES,
  CreateOrders: MANAGE_SALES,
  Quotations: VIEW_SALES,
  "View Quotation": VIEW_SALES,
  "Create Quotation": MANAGE_SALES,
  Invoices: VIEW_SALES,
  "View Invoice Details": VIEW_SALES,
  "Create Invoice": MANAGE_SALES,
  "Exchange Rates": VIEW_SALES,
  "Product Traceability": ROLES,
  Analytics: ["ADMIN", "MANAGER"],
  "Valuation Report": VIEW_SALES,
};

// Actions inside a screen that some of its viewers may not use
export const ACTIONS = {
  addInventory: STOCK_CHANGES,
  manageOrders: MANAGE_SALES,
  manageQuotations: MANAGE_SALES,
  manageInvoices: MANAGE_SALES,
};

export function isKnownRole(role) {
  return ROLES.includes(role);
}

// A screen missing from the list, no role, or a role this app doesn't know is allowed nothing
export function canOpen(screen, role) {
  return isKnownRole(role) && (SCREEN_ROLES[screen] ?? []).includes(role);
}

export function can(action, role) {
  return isKnownRole(role) && action.includes(role);
}

// The signed-in user's checked role, provided by App.js
export const RoleContext = createContext(null);

export function useRole() {
  return useContext(RoleContext);
}
