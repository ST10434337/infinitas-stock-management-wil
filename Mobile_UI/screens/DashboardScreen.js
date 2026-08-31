import React from "react";
import { View, Text } from "react-native";
import GlobalStyles from "../styles/GlobalStyles";
import BottomNavigation from "../components/BottomNavigation";
import {
  useListInventory,
  useListOrders,
  useListInvoices,
} from "@dataconnect/generated/react";

const MENU_ITEMS = [
  {
    title: "Inventory",
    icon: "package-variant",
    screen: "Inventory",
  },
  {
    title: "Orders",
    icon: "cart",
    screen: "Orders",
  },
  {
    title: "Quotations",
    icon: "file-document-outline",
    screen: "Quotations",
  },
  {
    title: "Invoices",
    icon: "receipt",
    screen: "Invoices",
  },
  {
    title: "Exchange Rates",
    icon: "currency-usd",
    screen: "Exchange Rates",
  },
  {
    title: "Traceability",
    icon: "barcode-scan",
    screen: "Product Traceability",
  },
  {
    title: "Analytics",
    icon: "chart-line",
    screen: "Valuation Report",
  },
  {
    title: "User Management",
    icon: "account-group",
    screen: "User Management",
  },
  {
    title: "Roles",
    icon: "shield-account",
    screen: "Roles",
  },
];

export default function DashboardScreen() {
  const { data: inventoryData } = useListInventory();
  const { data: ordersData } = useListOrders();
  const { data: invoicesData } = useListInvoices();

  const inventoryItems =
    inventoryData?.inventories?.reduce(
      (total, item) => total + (item?.quantity ?? 0),
      0
  ) ?? 0;

  const pendingOrders =
    ordersData?.orders?.filter(
      (order) => order.status === "PENDING"
  ).length ?? 0;

  const outstandingInvoices =
    invoicesData?.invoices?.filter(
      (invoice) => invoice.status !== "PAID"
  ).length ?? 0;
  return (
    <View style={GlobalStyles.screen}>
      <Text style={GlobalStyles.title}>Dashboard</Text>

      <View style={GlobalStyles.card}>
        <Text style={GlobalStyles.cardTitle}>Inventory Items</Text>
        <Text style={GlobalStyles.cardValue}>{inventoryItems.toLocaleString()}</Text>
      </View>

      <View style={GlobalStyles.card}>
        <Text style={GlobalStyles.cardTitle}>Pending Orders</Text>
        <Text style={GlobalStyles.cardValue}>{pendingOrders}</Text>
      </View>

      <View style={GlobalStyles.card}>
        <Text style={GlobalStyles.cardTitle}>Outstanding Invoices</Text>
        <Text style={GlobalStyles.cardValue}>{outstandingInvoices}</Text>
      </View>
    </View>
  );
}