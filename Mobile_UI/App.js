/** App.js is the main entry point for the IHMS mobile application.
 * It manages authentication state and user roles before displaying the appropriate application screens.
 * It configures the app's navigation structure and manages component hooks using React Hooks (React, 2026).
 * (Firebase, 2026)
*/

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { QueryFetchPolicy } from "firebase/data-connect";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { enableScreens } from "react-native-screens";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { auth } from "./src/firebase/firebase";
import { getCurrentUser } from "./src/dataconnect-generated";
import { RoleContext, canOpen, isKnownRole } from "./src/access";

// Screen Imports
import LoginScreen, { registrationSettled } from "./screens/LoginScreen";
import DrawerNavigator from "./navigation/DrawerNavigator";
import CreateQuotationScreen from "./screens/CreateQuotationScreen";
import ViewQuotationsScreen from "./screens/ViewQuotationsScreen";
import CreateInventoryScreen from "./screens/CreateInventoryScreen";
import ViewInventoryScreen from "./screens/ViewInventoryScreen";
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

// Screens opened on top of the drawer, each registered only for the roles that may open it
const STACK_SCREENS = [
  ["Create Invoice", CreateInvoiceScreen],
  ["View Invoice Details", ViewInvoiceDetailsScreen],
  ["Create Quotation", CreateQuotationScreen],
  ["View Quotation", ViewQuotationsScreen],
  ["Order Details", ViewOrderDetailsScreen],
  ["Create Inventory", CreateInventoryScreen],
  ["Orders", OrdersScreen],
  ["CreateOrders", CreateOrdersScreen],
  ["View Inventory", ViewInventoryScreen],
];

// What a signed-in user is told before being signed out when their profile doesn't let them in
const ACCOUNT_PROBLEMS = {
  missing: "Your account isn't set up for this system. Please contact an administrator.",
  inactive: "Your account has been deactivated. Please contact an administrator.",
  unknownRole: "Your account's role isn't recognised. Please contact an administrator.",
};

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  // Counts profile checks, so a slow answer for an earlier user is ignored
  const latestCheck = useRef(0);

  // Only an active profile with a known role lets the user in; nothing is shown while it loads
  const checkAccount = useCallback(async (firebaseUser) => {
    const check = ++latestCheck.current;
    setLoading(true);
    setLoadFailed(false);
    try {
      // A profile still being created on the Login screen is saved before it is checked
      await registrationSettled();
      // Data Connect caches one GetCurrentUser result for everyone, so fetch this user's own profile
      const result = await getCurrentUser({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      if (check !== latestCheck.current) return;
      const profile = result?.data?.users?.[0];
      const problem = !profile
        ? "missing"
        : !profile.active
          ? "inactive"
          : !isKnownRole(profile.role)
            ? "unknownRole"
            : null;

      if (problem) {
        setUser(null);
        setRole(null);
        await signOut(auth);
        alert(ACCOUNT_PROBLEMS[problem]);
        return;
      }

      setUser(firebaseUser);
      setRole(profile.role);
    } catch (error) {
      if (check !== latestCheck.current) return;
      console.error(error);
      // The user stays signed in so they can try again, but sees no screen until their profile loads
      setUser(firebaseUser);
      setRole(null);
      setLoadFailed(true);
    } finally {
      if (check === latestCheck.current) setLoading(false);
    }
  }, []);

/** The authentication state is monitored using Firebase Authentication's onAuthStateChange method, wich responds
 *  when the user's authentication state changes.
 *  This allows for easy monitoring of users that are already signed-in.
 *  Firebase (2026).
 */

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        latestCheck.current++;
        // Don't show the previous user's cached data to whoever signs in next
        queryClient.clear();
        setUser(null);
        setRole(null);
        setLoadFailed(false);
        setLoading(false);
        return;
      }

      await checkAccount(firebaseUser);
    });

    return unsubscribe;
  }, [checkAccount]);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#D32F2F" />
        <Text style={styles.message}>Loading your account...</Text>
      </View>
    );
  }

  if (loadFailed) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>Could not load your account. Please try again.</Text>
        <TouchableOpacity style={styles.button} accessibilityRole="button" onPress={() => checkAccount(user)}>
          <Text style={styles.buttonText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.secondaryButton]} accessibilityRole="button" onPress={handleSignOut}>
          <Text style={styles.buttonText}>Sign out</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
    <QueryClientProvider client={queryClient}>
      {/* Every navigation surface reads the signed-in user's checked role from here */}
      <RoleContext.Provider value={role}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {user && role ? (
            <>
              <Stack.Screen name="Main" component={DrawerNavigator} />
              {STACK_SCREENS.filter(([name]) => canOpen(name, role)).map(([name, component]) => (
                <Stack.Screen key={name} name={name} component={component} />
              ))}
              </>
          ) : (
            <Stack.Screen name="Login" component={LoginScreen} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
      </RoleContext.Provider>
    </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    backgroundColor: "#111111",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  message: {
    color: "#FFFFFF",
    fontSize: 16,
    marginTop: 16,
    marginBottom: 20,
    textAlign: "center",
  },

  button: {
    width: "100%",
    maxWidth: 320,
    height: 52,
    borderRadius: 12,
    backgroundColor: "#C62828",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  secondaryButton: {
    backgroundColor: "#1E1E1E",
    borderWidth: 1,
    borderColor: "#3A3A3A",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
