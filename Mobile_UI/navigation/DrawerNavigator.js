import React from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import CustomDrawer from "./CustomDrawer";
import AnalyticsScreen from "../screens/AnalyticsScreen";
import RolesScreen from "../screens/RolesScreen";
import InventoryScreen from "../screens/InventoryScreen";
import OrdersScreen from "../screens/OrdersScreen";
import QuotationsScreen from "../screens/QuotationsScreen";
import InvoicesScreen from "../screens/InvoicesScreen";
import ExchangeRatesScreen from "../screens/ExchangeRatesScreen";
import ProductTraceabilityScreen from "../screens/ProductTraceabilityScreen";
import ShipmentTrackingScreen from "../screens/ShipmentTrackingScreen";
import ValuationReportScreen from "../screens/ValuationReportScreen";
import UserManagementScreen from "../screens/UserManagementScreen";
import ManagementDataScreen from "../screens/ManagementDataScreen";
import HomeScreen from "../screens/HomeScreen";
import CaptureScreen from "../screens/CaptureScreen";

// Drawer navigation - provide convenient side navigation drawer.
// Vector icons - provides intuitive icons to improve user navigation of app.

// MaterialCommunityIcons provide visual icons for individual screens (React Navigation, 2026a; Expo, 2026).
// Functional areas are grouped together on the drawer-based navigation.

const Drawer = createDrawerNavigator();

export default function DrawerNavigator() {
  return (
    <Drawer.Navigator

drawerContent={(props)=>(
    <CustomDrawer {...props}/>
)}
      screenOptions={{
        headerStyle: {
          backgroundColor: "#121212",
        },
        headerTintColor: "#FFFFFF",
        drawerStyle: {
          backgroundColor: "#121212",
          width: 340,
        },
        drawerActiveTintColor: "#C62828",
        drawerInactiveTintColor: "#FFFFFF",
      }}
    >
      <Drawer.Screen
    name="Home"
    component={HomeScreen}
/>

      <Drawer.Screen
    name="Capture"
    component={CaptureScreen}
/>
      <Drawer.Screen
  name="Inventory"
  component={InventoryScreen}
  options={{
    drawerIcon: ({ color, size }) => (
      <MaterialCommunityIcons
        name="package-variant"
        color={color}
        size={size}
      />
    ),
  }}
/>
      <Drawer.Screen
  name="Management Data"
  component={ManagementDataScreen}
  options={{
    drawerIcon: ({ color, size }) => (
      <MaterialCommunityIcons
        name="database"
        color={color}
        size={size}
      />
    ),
  }}
/>
      <Drawer.Screen
  name="Orders"
  component={OrdersScreen}
  options={{
    drawerIcon: ({ color, size }) => (
      <MaterialCommunityIcons
        name="cart"
        color={color}
        size={size}
      />
    ),
  }}
/>
      <Drawer.Screen
  name="Quotations"
  component={QuotationsScreen}
  options={{
    drawerIcon: ({ color, size }) => (
      <MaterialCommunityIcons
        name="file-document-outline"
        color={color}
        size={size}
      />
    ),
  }}
/>
      <Drawer.Screen
  name="Invoices"
  component={InvoicesScreen}
  options={{
    drawerIcon: ({ color, size }) => (
      <MaterialCommunityIcons
        name="receipt"
        color={color}
        size={size}
      />
    ),
  }}
/>
      <Drawer.Screen
  name="Exchange Rates"
  component={ExchangeRatesScreen}
  options={{
    drawerIcon: ({ color, size }) => (
      <MaterialCommunityIcons
        name="currency-usd"
        color={color}
        size={size}
      />
    ),
  }}
/>
      <Drawer.Screen
  name="Product Traceability"
  component={ProductTraceabilityScreen}
  options={{
    drawerIcon: ({ color, size }) => (
      <MaterialCommunityIcons
        name="barcode"
        color={color}
        size={size}
      />
    ),
  }}
/>
      <Drawer.Screen
  name="Shipment Tracking"
  component={ShipmentTrackingScreen}
  options={{
    drawerIcon: ({ color, size }) => (
      <MaterialCommunityIcons
        name="truck-delivery"
        color={color}
        size={size}
      />
    ),
  }}
/>
      <Drawer.Screen
  name="Valuation Report"
  component={ValuationReportScreen}
  options={{
    drawerIcon: ({ color, size }) => (
      <MaterialCommunityIcons
        name="chart-line"
        color={color}
        size={size}
      />
    ),
  }}
/>
      <Drawer.Screen
  name="User Management"
  component={UserManagementScreen}
  options={{
    drawerIcon: ({ color, size }) => (
      <MaterialCommunityIcons
        name="account-group"
        color={color}
        size={size}
      />
    ),
  }}
/>
      <Drawer.Screen
  name="Analytics"
  component={AnalyticsScreen}
  options={{
    drawerIcon: ({ color, size }) => (
      <MaterialCommunityIcons
        name="chart-bar"
        color={color}
        size={size}
      />
    ),
  }}    
/>

      <Drawer.Screen
  name="Roles"
  component={RolesScreen}
  options={{
    drawerIcon: ({ color, size }) => (
      <MaterialCommunityIcons
        name="shield-account"
        color={color}
        size={size}
      />
    ),
  }}
/>
    </Drawer.Navigator>
  );
}
