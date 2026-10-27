import { createContext, useContext } from "react";
import { matchPath } from "react-router";
import { UserRole, type GetCurrentUserData } from "@dataconnect/generated";

const { ADMIN, MANAGER, SALES_REP, INVENTORY_CLERK, SUPPLIER_COORDINATOR } = UserRole;
const EVERY_ROLE = [ADMIN, MANAGER, SALES_REP, INVENTORY_CLERK, SUPPLIER_COORDINATOR];

export interface Permission {
  label: string;
  roles: UserRole[];
}

// The Data Connect operations behind them check the same roles, so hiding a control is never the only protection
export const PERMISSIONS = {
  dashboard: { label: "Dashboard", roles: EVERY_ROLE },
  viewInventory: { label: "Inventory — view", roles: EVERY_ROLE },
  addInventory: { label: "Inventory — add item", roles: [ADMIN, INVENTORY_CLERK] },
  barcodeScan: { label: "Barcode Scan", roles: [ADMIN, INVENTORY_CLERK] },
  viewOrders: { label: "Orders — view", roles: [ADMIN, MANAGER, SALES_REP] },
  manageOrders: { label: "Orders — create and edit", roles: [ADMIN, SALES_REP] },
  viewQuotations: { label: "Quotations — view", roles: [ADMIN, MANAGER, SALES_REP] },
  manageQuotations: { label: "Quotations — create and edit", roles: [ADMIN, SALES_REP] },
  viewInvoices: { label: "Invoices — view", roles: [ADMIN, MANAGER, SALES_REP] },
  manageInvoices: { label: "Invoices — create and edit", roles: [ADMIN, SALES_REP] },
  exchangeRates: { label: "Exchange Rates", roles: [ADMIN, MANAGER, SALES_REP] },
  traceability: { label: "Product Traceability", roles: EVERY_ROLE },
  valuationReport: { label: "Valuation Report", roles: [ADMIN, MANAGER, SALES_REP] },
  managementData: { label: "Management Data (see tabs below)", roles: EVERY_ROLE },
  userManagement: { label: "User Management", roles: [ADMIN] },
} satisfies Record<string, Permission>;

// Every page in routes.tsx and the permission it needs, so a child page never inherits its parent's access
// Fixed paths come before /inventory/:id so they are never read as an inventory id
const ROUTE_PERMISSIONS: [string, Permission][] = [
  ["/dashboard", PERMISSIONS.dashboard],
  ["/inventory", PERMISSIONS.viewInventory],
  ["/inventory/add", PERMISSIONS.addInventory],
  ["/inventory/scan", PERMISSIONS.barcodeScan],
  ["/inventory/:id", PERMISSIONS.viewInventory],
  ["/orders", PERMISSIONS.viewOrders],
  ["/orders/create", PERMISSIONS.manageOrders],
  ["/orders/:id", PERMISSIONS.viewOrders],
  ["/quotations", PERMISSIONS.viewQuotations],
  ["/quotations/:id", PERMISSIONS.viewQuotations],
  ["/invoices", PERMISSIONS.viewInvoices],
  ["/invoices/:id", PERMISSIONS.viewInvoices],
  ["/exchange-rate", PERMISSIONS.exchangeRates],
  ["/traceability", PERMISSIONS.traceability],
  ["/valuation-report", PERMISSIONS.valuationReport],
  ["/management-data", PERMISSIONS.managementData],
  ["/user-management", PERMISSIONS.userManagement],
];

export type ManagementTab = "manufacturers" | "suppliers" | "locations" | "hospitals" | "salesReps";

// Who can add and delete on each Management Data tab, and who can only look
// Sales reps can't be added here at all, since a profile on its own has no sign-in account
export const MANAGEMENT_TABS: { tab: ManagementTab; label: string; manage: UserRole[]; view: UserRole[] }[] = [
  { tab: "manufacturers", label: "Manufacturers", manage: [ADMIN, SUPPLIER_COORDINATOR], view: [MANAGER] },
  { tab: "suppliers", label: "Suppliers", manage: [ADMIN, SUPPLIER_COORDINATOR], view: [MANAGER] },
  { tab: "locations", label: "Locations", manage: [ADMIN, INVENTORY_CLERK], view: [MANAGER] },
  { tab: "hospitals", label: "Hospitals", manage: [ADMIN], view: [MANAGER, SALES_REP] },
  { tab: "salesReps", label: "Sales Reps", manage: [ADMIN], view: [MANAGER] },
];

// A role read from the database, which may be missing or one this app doesn't know
export type Role = UserRole | string | null | undefined;

export function isKnownRole(role: Role): role is UserRole {
  return EVERY_ROLE.includes(role as UserRole);
}

// No role, or a role this app doesn't know, is allowed nothing
export function can(permission: Permission, role: Role) {
  return isKnownRole(role) && permission.roles.includes(role);
}

// A page missing from the list is open to nobody
export function canAccess(pathname: string, role: Role) {
  const route = ROUTE_PERMISSIONS.find(([path]) => matchPath({ path, end: true }, pathname));
  return route ? can(route[1], role) : false;
}

export function canManageTab(tab: ManagementTab, role: Role) {
  const rule = MANAGEMENT_TABS.find((entry) => entry.tab === tab);
  return !!rule && isKnownRole(role) && rule.manage.includes(role);
}

export function canViewTab(tab: ManagementTab, role: Role) {
  const rule = MANAGEMENT_TABS.find((entry) => entry.tab === tab);
  return !!rule && isKnownRole(role) && [...rule.manage, ...rule.view].includes(role);
}

// The signed-in user's own active profile, provided by ProtectedRoute once it has been checked
export type CurrentUser = GetCurrentUserData["users"][number];

export const CurrentUserContext = createContext<CurrentUser | null>(null);

export function useCurrentUser() {
  return useContext(CurrentUserContext);
}

export function useRole(): Role {
  return useCurrentUser()?.role ?? null;
}
