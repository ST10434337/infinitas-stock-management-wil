import React, { useState } from "react";
import {
  DrawerContentScrollView,
  DrawerItem,
} from "@react-navigation/drawer";

import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";
import { signOut } from "firebase/auth";
import { auth } from "../src/firebase/firebase";
import { useGetCurrentUser } from "@dataconnect/generated/react";

// React Navigation provides DrawerContentScrollView and DrawerItem components for the side navigation drawer menu.
// Section icons are used throughout the drawer to indicate different sections.

// Signs the currently authenticated Firebase user out of the application.

const handleLogout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error(error);
  }
};

// (React Navigation, 2026a)

// Define's the drawer's navigation groups.
// Navigation options are grouped into logical sections and filtered according to the authenticated user's role.
// This keeps the navigation menu organised while filtering the navigation options according to the 
// authenticated user's role.
// (Expo, 2026)

const SECTIONS = [
  {
    title: "OPERATIONS",
    icon: "briefcase-outline",
    roles: ["ADMIN", "MANAGER", "SALES_REP", "INVENTORY_CLERK", "SUPPLIER_COORDINATOR"],
    items: [
      {
        label: "Inventory",
        route: "Inventory",
        icon: "package-variant",
        roles: ["ADMIN", "MANAGER", "SALES_REP", "INVENTORY_CLERK", "SUPPLIER_COORDINATOR"],
      },
      {
        label: "Orders",
        route: "Orders",
        icon: "cart-outline",
        roles: ["ADMIN", "MANAGER", "SALES_REP"],
      },
    ],
  },

  {
    title: "FINANCIAL",
    icon: "cash-multiple",
    roles: ["ADMIN", "MANAGER", "SALES_REP"],
    items: [
      {
        label: "Quotations",
        route: "Quotations",
        icon: "file-document-outline",
        roles: ["ADMIN", "MANAGER", "SALES_REP"],
      },
      {
        label: "Invoices",
        route: "Invoices",
        icon: "receipt",
        roles: ["ADMIN", "MANAGER", "SALES_REP"],
      },
      {
        label: "Exchange Rates",
        route: "Exchange Rates",
        icon: "currency-usd",
        roles: ["ADMIN", "MANAGER", "SALES_REP"],
      },
    ],
  },

  {
    title: "TRACEABILITY",
    icon: "barcode-scan",
    roles: ["ADMIN", "MANAGER", "SALES_REP", "INVENTORY_CLERK", "SUPPLIER_COORDINATOR"],
    items: [
      {
        label: "Product Traceability",
        route: "Product Traceability",
        icon: "barcode-scan",
        roles: ["ADMIN", "MANAGER", "SALES_REP", "INVENTORY_CLERK", "SUPPLIER_COORDINATOR"],
      },
      {
        label: "Shipment Tracking",
        route: "Shipment Tracking",
        icon: "truck-delivery",
        roles: ["ADMIN", "MANAGER", "SALES_REP", "INVENTORY_CLERK", "SUPPLIER_COORDINATOR"],
      },
    ],
  },

  {
    title: "ANALYTICS",
    icon: "chart-line",
    roles: ["ADMIN", "MANAGER", "SALES_REP"],
    items: [
      {
        label: "Analytics",
        route: "Analytics",
        icon: "chart-bar",
        roles: ["ADMIN", "MANAGER"],
      },
      {
        label: "Valuation Report",
        route: "Valuation Report",
        icon: "chart-line",
        roles: ["ADMIN", "MANAGER", "SALES_REP"],
      },
    ],
  },

  {
    title: "ADMIN",
    icon: "shield-account",
    roles: ["ADMIN"],
    items: [
      {
        label: "User Management",
        route: "User Management",
        icon: "account-group",
        roles: ["ADMIN"],
      },
      {
        label: "Roles",
        route: "Roles",
        icon: "shield-account",
        roles: ["ADMIN"],
      },
    ],
  },
];

export default function CustomDrawer(props) {
  const { data: userData } = useGetCurrentUser();
  const userRole = userData?.users?.[0]?.role ?? "SALES_REP";

// Stores which navigation sections are currently expanded.
// User can then open or collapse groups of related navigation options.
// (React, 2026b)

  const [expandedSections, setExpandedSections] = useState({
    OPERATIONS: true,
    FINANCIAL: false,
    TRACEABILITY: false,
    ANALYTICS: false,
    ADMIN: false,
  });

  const currentRoute =
    props.state.routeNames[props.state.index];

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <View style={styles.container}>

      <DrawerContentScrollView
        {...props}
        showsVerticalScrollIndicator={false}
      >

        {/* HEADER */}

        <View style={styles.header}>

          <Image
            source={require("../assets/ihms_logo.png")}
            style={styles.logo}
          />

          <Text style={styles.title}>
            IHMS
          </Text>

          <Text style={styles.subtitle}>
            Inventory Management System
          </Text>

        </View>

        {/* HOME */}

        <DrawerItem
          label="Home"
          style={styles.drawerItem}
          labelStyle={styles.drawerLabel}
          activeTintColor="#C62828"
          inactiveTintColor="#FFFFFF"
          icon={({ color }) => (
            <MaterialCommunityIcons
              name="home"
              size={22}
              color={color}
            />
          )}
          focused={currentRoute === "Home"}
          onPress={() =>
            props.navigation.navigate("Home")
          }
        />

        {/* CAPTURE */}

        <DrawerItem
          label="Capture"
          style={styles.drawerItem}
          labelStyle={styles.drawerLabel}
          activeTintColor="#C62828"
          inactiveTintColor="#FFFFFF"
          icon={({ color }) => (
            <MaterialCommunityIcons
              name="barcode-scan"
              size={22}
              color={color}
            />
          )}
          focused={currentRoute === "Capture"}
          onPress={() =>
            props.navigation.navigate("Capture")
          }
        />

        <View style={styles.separator} />

        {SECTIONS.filter((section) => section.roles.includes(userRole)).map((section) => {
          const visibleItems = section.items.filter((item) => item.roles.includes(userRole));
          if (visibleItems.length === 0) return null;

          return (
            <View key={section.title}>
              <TouchableOpacity
                style={styles.sectionHeader}
                onPress={() => toggleSection(section.title)}
              >
                <View style={styles.sectionTitleContainer}>
                  <MaterialCommunityIcons
                    name={section.icon}
                    size={22}
                    color="#A8A8A8"
                  />
                  <Text style={styles.heading}>
                    {section.title}
                  </Text>
                </View>

                <MaterialCommunityIcons
                  name={
                    expandedSections[section.title]
                      ? "chevron-up"
                      : "chevron-down"
                  }
                  size={20}
                  color="#888888"
                />
              </TouchableOpacity>

              {expandedSections[section.title] &&
                visibleItems.map((item) => (
                  <DrawerItem
                    key={item.route}
                    style={[
                      styles.drawerItem,
                      styles.submenuItem,
                      currentRoute === item.route &&
                        styles.activeDrawerItem,
                    ]}
                    labelStyle={[
                      styles.drawerLabel,
                      currentRoute === item.route &&
                        styles.activeDrawerLabel,
                    ]}
                    activeTintColor="#FFFFFF"
                    inactiveTintColor="#FFFFFF"
                    label={item.label}
                    icon={({ color }) => (
                      <MaterialCommunityIcons
                        name={item.icon}
                        size={20}
                        color={color}
                      />
                    )}
                    focused={currentRoute === item.route}
                    onPress={() =>
                      props.navigation.navigate(item.route)
                    }
                  />
                ))}
            </View>
          );
        })}

      </DrawerContentScrollView>

      {/* FOOTER */}

      <View style={styles.logoutContainer}>

        <DrawerItem
          label="Logout"
          style={styles.drawerItem}
          labelStyle={styles.drawerLabel}
          inactiveTintColor="#FFFFFF"
          icon={({ color }) => (
            <MaterialCommunityIcons
              name="logout"
              size={22}
              color={color}
            />
          )}
          onPress={handleLogout}
        />

        <Text style={styles.version}>
          Version 1.0
        </Text>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

// STYLING FOR DRAWER

  container: {
    flex: 1,
    backgroundColor: "#121212",
  },

 // HEADER

  header: {
    alignItems: "center",
    paddingTop: 30,
    paddingBottom: 24,
    paddingHorizontal: 24,
  },

  logo: {
    width: "100%",
    height: 85,
    resizeMode: "contain",
    marginBottom: 22,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: 1,
  },

  subtitle: {
    color: "#8F8F8F",
    fontSize: 13,
    marginTop: 6,
    letterSpacing: 0.5,
  },

 // DIVIDER (MARK DIFFERENT SECTIONS IN DRAWER MENU)

  separator: {
    height: 1,
    backgroundColor: "#2E2E2E",
    marginHorizontal: 18,
    marginVertical: 18,
  },

 // SECTION HEADINGS 

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    paddingHorizontal: 20,
    paddingVertical: 14,

    marginTop: 12,
  },

  sectionTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  heading: {
    color: "#A8A8A8",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1.6,
    marginLeft: 10,
    textTransform: "uppercase",
  },

  // SUB MENU ITEMS

  drawerItem: {
    marginLeft: 34,          
    marginRight: 12,

    borderRadius: 12,

    marginVertical: 2,

    paddingVertical: 2,
  },

  drawerLabel: {
    color: "#F5F5F5",
    fontSize: 15,
    fontWeight: "500",
    marginLeft: 6,
  },

 // ACTIVE MENU - HIGHLIGHTS THE SECTION WHERE THE USER IS AT THE MOMENT

  activeItem: {
    backgroundColor: "#242424",

    borderLeftWidth: 4,
    borderLeftColor: "#C62828",

    borderRadius: 10,
  },

  activeLabel: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  // LOGOUT

  logoutContainer: {
    marginTop: 28,
    marginHorizontal: 18,

    paddingTop: 18,

    borderTopWidth: 1,
    borderTopColor: "#2E2E2E",
  },

  logoutButton: {
    flexDirection: "row",
    alignItems: "center",

    paddingVertical: 14,
    paddingHorizontal: 16,

    borderRadius: 12,
  },

  logoutLabel: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 14,
  },

  // FOOTER
  // The footer remains separate from the scrollable navigation.
  // This keeps the Logout action visible at the bottom.

  footer: {
    paddingTop: 12,
    paddingBottom: 20,
    alignItems: "center",
  },

  version: {
    color: "#666666",
    fontSize: 11,
    letterSpacing: 0.5,
  },

});