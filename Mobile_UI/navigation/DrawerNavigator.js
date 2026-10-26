import React from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import CustomDrawer from "./CustomDrawer";
import AnalyticsScreen from "../screens/AnalyticsScreen";
import InventoryScreen from "../screens/InventoryScreen";
import OrdersScreen from "../screens/OrdersScreen";
import QuotationsScreen from "../screens/QuotationsScreen";
import InvoicesScreen from "../screens/InvoicesScreen";
import ExchangeRatesScreen from "../screens/ExchangeRatesScreen";
import ProductTraceabilityScreen from "../screens/ProductTraceabilityScreen";
import ValuationReportScreen from "../screens/ValuationReportScreen";
import HomeScreen from "../screens/HomeScreen";
import CaptureScreen from "../screens/CaptureScreen";
import { canOpen, useRole } from "../src/access";

// Drawer navigation - provide convenient side navigation drawer.
// Vector icons - provides intuitive icons to improve user navigation of app.

// MaterialCommunityIcons provide visual icons for individual screens (React Navigation, 2026a; Expo, 2026).
// Functional areas are grouped together on the drawer-based navigation.

const Drawer = createDrawerNavigator();

// Every drawer screen and its icon (Home and Capture have none, as before)
const DRAWER_SCREENS = [
  { name: "Home", component: HomeScreen },
  { name: "Capture", component: CaptureScreen },
  { name: "Inventory", component: InventoryScreen, icon: "package-variant" },
  { name: "Orders", component: OrdersScreen, icon: "cart" },
  { name: "Quotations", component: QuotationsScreen, icon: "file-document-outline" },
  { name: "Invoices", component: InvoicesScreen, icon: "receipt" },
  { name: "Exchange Rates", component: ExchangeRatesScreen, icon: "currency-usd" },
  { name: "Product Traceability", component: ProductTraceabilityScreen, icon: "barcode" },
  { name: "Valuation Report", component: ValuationReportScreen, icon: "chart-line" },
  { name: "Analytics", component: AnalyticsScreen, icon: "chart-bar" },
];

export default function DrawerNavigator() {
  // Only the screens this role may open are registered, so no menu, shortcut or navigate() call can reach the others
  const role = useRole();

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
      {DRAWER_SCREENS.filter((screen) => canOpen(screen.name, role)).map((screen) => (
        <Drawer.Screen
          key={screen.name}
          name={screen.name}
          component={screen.component}
          options={
            screen.icon
              ? {
                  drawerIcon: ({ color, size }) => (
                    <MaterialCommunityIcons name={screen.icon} color={color} size={size} />
                  ),
                }
              : undefined
          }
        />
      ))}
    </Drawer.Navigator>
  );
}
