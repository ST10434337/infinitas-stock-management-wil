import { createBrowserRouter, Navigate } from "react-router";

import Layout from "./components/Layout";
import Login from "./components/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import RequireAccess from "./components/RequireAccess";

import Dashboard from "./components/Dashboard";
import InventoryList from "./components/InventoryList";
import InventoryDetails from "./components/InventoryDetails";
import AddInventory from "./components/AddInventory";
import BarcodeScan from "./components/BarcodeScan";
import OrdersList from "./components/OrdersList";
import CreateOrder from "./components/CreateOrder";
import ViewOrder from "./components/ViewOrder";
import Quotations from "./components/Quotations";
import ViewQuotation from "./components/ViewQuotation";
import Invoices from "./components/Invoices";
import ViewInvoice from "./components/ViewInvoice";
import Traceability from "./components/Traceability";
import ExchangeRate from "./components/ExchangeRate";
import ValuationReport from "./components/ValuationReport";
import UserManagement from "./components/UserManagement";
import ManagementData from "./components/ManagementData";

export const router = createBrowserRouter([
  {
    path: "/login",
    Component: Login,
  },
  {
    Component: ProtectedRoute,
    children: [
      {
        path: "/",
        Component: Layout,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          {
            // Each page checks the signed-in user's role before it opens
            Component: RequireAccess,
            children: [
              { path: "dashboard", Component: Dashboard },
              { path: "inventory", Component: InventoryList },
              { path: "inventory/:id", Component: InventoryDetails },
              { path: "inventory/add", Component: AddInventory },
              { path: "inventory/scan", Component: BarcodeScan },
              { path: "orders", Component: OrdersList },
              { path: "orders/create", Component: CreateOrder },
              { path: "orders/:id", Component: ViewOrder },
              { path: "quotations", Component: Quotations },
              { path: "quotations/:id", Component: ViewQuotation },
              { path: "invoices", Component: Invoices },
              { path: "invoices/:id", Component: ViewInvoice },
              { path: "traceability", Component: Traceability },
              { path: "exchange-rate", Component: ExchangeRate },
              { path: "valuation-report", Component: ValuationReport },
              { path: "user-management", Component: UserManagement },
              { path: "management-data", Component: ManagementData },
            ],
          },
          // Any other address, such as the removed Shipment Tracking page, goes to the Dashboard every role can open
          { path: "*", element: <Navigate to="/dashboard" replace /> },
        ],
      },
    ],
  },
]);
