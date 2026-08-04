import "./src/firebase/firebase";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

import React, { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./src/firebase/firebase";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {getCurrentUser,} from "@dataconnect/generated";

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
const [user, setUser] = useState(null);
const [loading, setLoading] = useState(true);
const [role, setRole] = useState(null);

useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {

    if (!firebaseUser) {
      // I clear the authenticated user when nobody is signed in.
      setUser(null);
      setRole(null);
      setLoading(false);
      return;
    }

    try {

      // I load the user's application profile.
      const result = await getCurrentUser();

      // I stop the login process if the account does not exist in IHMS.
      if (result.data.users.length === 0) {

        await signOut(auth);

        alert(
          "This account has not been created by an administrator."
        );

      return;
    }

      // I store the authenticated Firebase user.
      setUser(firebaseUser);

      // I store the application role.
      setRole(result.data.users[0].role);

    } catch (error) {

      console.error(error);

      await signOut(auth);

      alert(
        "Unable to load your IHMS profile. Please contact an administrator."
      );

    } finally {

      setLoading(false);

    }

  });

  return unsubscribe;

}, []);

if (loading) {
  return null;
}
return (
  <QueryClientProvider client={queryClient}>
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {user ? (
          <>
            {/* I show these screens only after the user has signed in. */}

            <Stack.Screen
              name="Main"
              component={DrawerNavigator}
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
            />

            <Stack.Screen
              name="View Inventory"
              component={ViewInventoryScreen}
            />
          </>
        ) : (
          <>
            {/* I only show authentication screens while the user is signed out. */}

            <Stack.Screen
              name="Login"
              component={LoginScreen}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  </QueryClientProvider>
);
}