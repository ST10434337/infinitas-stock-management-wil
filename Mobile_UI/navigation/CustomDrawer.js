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
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { signOut } from "firebase/auth";
import { auth } from "../src/firebase/firebase";
import { canOpen, useRole } from "../src/access";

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
// Navigation options are grouped into logical sections and filtered with the shared rules in src/access.js.
// This keeps the navigation menu organised while filtering the navigation options according to the 
// authenticated user's role.
// (Expo, 2026)

const SECTIONS = [
  {
    title: "OPERATIONS",
    icon: "briefcase-outline",
    items: [
      {
        label: "Inventory",
        route: "Inventory",
        icon: "package-variant",
      },
      {
        label: "Orders",
        route: "Orders",
        icon: "cart-outline",
      },
    ],
  },

  {
    title: "FINANCIAL",
    icon: "cash-multiple",
    items: [
      {
        label: "Quotations",
        route: "Quotations",
        icon: "file-document-outline",
      },
      {
        label: "Invoices",
        route: "Invoices",
        icon: "receipt",
      },
      {
        label: "Exchange Rates",
        route: "Exchange Rates",
        icon: "currency-usd",
      },
    ],
  },

  {
    title: "TRACEABILITY",
    icon: "barcode-scan",
    items: [
      {
        label: "Product Traceability",
        route: "Product Traceability",
        icon: "barcode-scan",
      },
    ],
  },

  {
    title: "ANALYTICS",
    icon: "chart-line",
    items: [
      {
        label: "Analytics",
        route: "Analytics",
        icon: "chart-bar",
      },
      {
        label: "Valuation Report",
        route: "Valuation Report",
        icon: "chart-line",
      },
    ],
  },
];

export default function CustomDrawer(props) {
  // The role App.js checked, so nothing is offered while it is missing or unknown
  const userRole = useRole();
  const insets = useSafeAreaInsets();

// Stores which navigation sections are currently expanded.
// User can then open or collapse groups of related navigation options.
// (React, 2026b)

  const [expandedSections, setExpandedSections] = useState({
    OPERATIONS: true,
    FINANCIAL: false,
    TRACEABILITY: false,
    ANALYTICS: false,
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

      {/* The footer below meets the system bar, so the menu drops the bottom gap the library adds */}
      <DrawerContentScrollView
        {...props}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.menuContent}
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

        {/* CAPTURE, only for roles that can capture stock */}

        {canOpen("Capture", userRole) && (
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
        )}

        <View style={styles.separator} />

        {SECTIONS.map((section) => {
          const visibleItems = section.items.filter((item) => canOpen(item.route, userRole));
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

      {/* Keeps Logout above the phone's navigation buttons or gesture bar */}
      <View style={[styles.logoutContainer, { paddingBottom: insets.bottom + 12 }]}>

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

  menuContent: {
    paddingBottom: 12,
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