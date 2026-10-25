/** App.js is the main entry point for the IHMS mobile application.
 * It manages authentication state and user roles before displaying the appropriate application screens.
 * It configures the app's navigation structure and manages component hooks using React Hooks (React, 2026).
 * (Firebase, 2026)
*/

import React, { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { QueryFetchPolicy } from "firebase/data-connect";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { enableScreens } from "react-native-screens";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { auth } from "./src/firebase/firebase";
import { getCurrentUser } from "./src/dataconnect-generated";

// Screen Imports
import LoginScreen, { registrationSettled } from "./screens/LoginScreen";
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

const queryClient = new QueryClient();
const Stack = createNativeStackNavigator();
enableScreens();
// Temporary Debug Log: Check for undefined components in terminal
console.log("Component Imports Check:", {
  DrawerNavigator: !!DrawerNavigator,
  LoginScreen: !!LoginScreen,
  CreateInvoiceScreen: !!CreateInvoiceScreen,
});

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);

/** The authentication state is monitored using Firebase Authentication's onAuthStateChange method, wich responds
 *  when the user's authentication state changes.
 *  This allows for easy monitoring of users that are already signed-in.
 *  Firebase (2026).
 */

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        // Don't show the previous user's cached data to whoever signs in next
        queryClient.clear();
        setUser(null);
        setRole(null);
        setLoading(false);
        return;
      }

      try {
        // A profile still being created on the Login screen is saved before it is checked
        await registrationSettled();
        // Data Connect caches one GetCurrentUser result for everyone, so fetch this user's own profile
        const result = await getCurrentUser({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
        if (result?.data?.users?.length === 0) {
          await signOut(auth);
         alert("No profile found for this user in IHMS database.");
          return;
        }

        setUser(firebaseUser);
        setRole(result.data.users[0].role);
      } catch (error) {
        console.error(error);
        await signOut(auth);
        alert("Unable to load your IHMS profile. Please contact an administrator.");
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
    <SafeAreaProvider>
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {user ? (
            <>
              <Stack.Screen name="Main" component={DrawerNavigator} />
                <Stack.Screen name="Create Invoice" component={CreateInvoiceScreen} />
                <Stack.Screen name="View Invoice Details" component={ViewInvoiceDetailsScreen} />
                <Stack.Screen name="Create Quotation" component={CreateQuotationScreen} />
                <Stack.Screen name="View Quotation" component={ViewQuotationsScreen} />
                <Stack.Screen name="Order Details" component={ViewOrderDetailsScreen} />
                <Stack.Screen name="Create Inventory" component={CreateInventoryScreen} />
                <Stack.Screen name="Roles" component={RolesScreen} />
                <Stack.Screen name="User Management" component={UserManagementScreen} />
                <Stack.Screen name="Shipment Tracking" component={ShipmentTrackingScreen} />
                <Stack.Screen name="Orders" component={OrdersScreen} />
                <Stack.Screen name="CreateOrders" component={CreateOrdersScreen} />
                <Stack.Screen name="View Inventory" component={ViewInventoryScreen} />
              </>
          ) : (
            <Stack.Screen name="Login" component={LoginScreen} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </QueryClientProvider>
    </SafeAreaProvider>
  );
}