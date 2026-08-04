import "./src/firebase/firebase";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LoginScreen from "./screens/LoginScreen";
import DrawerNavigator from "./navigation/DrawerNavigator";
import CreateQuotationScreen from "./screens/CreateQuotationScreen";
import ViewQuotationsScreen from "./screens/ViewQuotationsScreen";
import CreateInventoryScreen from "./screens/CreateInventoryScreen";
import ViewInventoryScreen from "./screens/ViewInventoryScreen";
import RolesScreen from "./screens/RolesScreen";
import UserManagementScreen from "./screens/UserManagementScreen";
import ShipmentTrackingScreen from "./screens/ShipmentTrackingScreen";
import ViewOrderDetailsScreen from "./screens/ViewOrderDetailsScreen";
import OrdersScreen from "./screens/OrdersScreen";
import CreateOrdersScreen from "./screens/CreateOrdersScreen";
import CreateInvoiceScreen from "./screens/CreateInvoiceScreen";
import ViewInvoiceDetailsScreen from "./screens/ViewInvoiceDetailsScreen";

const Stack = createNativeStackNavigator();

export default function App() {
return (
    <QueryClientProvider client={queryClient}>
        <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen
          name="Login"
          component={LoginScreen}
        />

        <Stack.Screen
          name="Create Invoice"
          component={CreateInvoiceScreen}
        />

        <Stack.Screen
          name="View Invoice Details"
          component={ViewInvoiceDetailsScreen}
        />

        <Stack.Screen
          name="Main"
          component={DrawerNavigator}
        />

        <Stack.Screen
          name="Create Quotation"
          component={CreateQuotationScreen}
        />

        <Stack.Screen
          name="View Quotation"
          component={ViewQuotationsScreen}
        />

        <Stack.Screen
          name="Order Details"
          component={ViewOrderDetailsScreen}
        />

        <Stack.Screen
          name="Create Inventory"
          component={CreateInventoryScreen}
        />

        <Stack.Screen
          name="Roles"
          component={RolesScreen}
        />

        <Stack.Screen
          name="User Management"
          component={UserManagementScreen}
        />

        <Stack.Screen
          name="Shipment Tracking"
          component={ShipmentTrackingScreen}
        />

        <Stack.Screen
          name="Orders"
          component={OrdersScreen}
        />

        <Stack.Screen
          name="CreateOrders"
          component={CreateOrdersScreen}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="View Inventory"
          component={ViewInventoryScreen}
        />

      </Stack.Navigator>
        </NavigationContainer>
    </QueryClientProvider>
);
}