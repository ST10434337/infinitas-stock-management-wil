import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

import {
  DrawerContentScrollView,
  DrawerItem,
} from "@react-navigation/drawer";

import { MaterialCommunityIcons } from "@expo/vector-icons";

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
        icon: "cart",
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
      {
        label: "Shipment Tracking",
        route: "Shipment Tracking",
        icon: "truck-delivery",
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

  {
    title: "ADMIN",
    icon: "account-group",
    items: [
      {
        label: "User Management",
        route: "User Management",
        icon: "account-group",
      },
    ],
  },

  {
    title: "ROLES",
    icon: "shield-account",
    items: [
      {
        label: "Roles",
        route: "Roles",
        icon: "shield-account",
      },
    ],
  },
];

export default function CustomDrawer(props) {
  const [expandedSections, setExpandedSections] = useState({
    OPERATIONS: true,
    FINANCIAL: false,
    TRACEABILITY: false,
    ANALYTICS: false,
    ADMIN: false,
    ROLES: false,
  });

  const toggleSection = (section) => {
    setExpandedSections((previous) => ({
      ...previous,
      [section]: !previous[section],
    }));
  };

  return (
    <View style={styles.container}>
      <DrawerContentScrollView {...props}>
        <View style={styles.header}>
          <Image
            source={require("../assets/ihms_logo.png")}
            style={styles.logo}
          />

          <Text style={styles.title}>IHMS</Text>

          <Text style={styles.subtitle}>
            Inventory Management System
          </Text>
        </View>

        {/* HOME */}

        <DrawerItem
          label="Home"
          labelStyle={styles.drawerLabel}
          activeTintColor="#E53935"
          inactiveTintColor="#FFFFFF"
          icon={({ color, size }) => (
            <MaterialCommunityIcons
              name="home"
              color={color}
              size={size}
            />
          )}
          onPress={() => props.navigation.navigate("Home")}
        />

        {/* CAPTURE */}

        <DrawerItem
          label="Capture"
          labelStyle={styles.drawerLabel}
          activeTintColor="#E53935"
          inactiveTintColor="#FFFFFF"
          icon={({ color, size }) => (
            <MaterialCommunityIcons
              name="barcode-scan"
              color={color}
              size={size}
            />
          )}
          onPress={() => props.navigation.navigate("Capture")}
        />

        <View style={styles.separator} />

        {SECTIONS.map((section) => (
          <View key={section.title}>
            <TouchableOpacity
              style={styles.sectionHeader}
              onPress={() => toggleSection(section.title)}
            >
              <View style={styles.sectionTitleContainer}>
                <MaterialCommunityIcons
                  name={section.icon}
                  size={22}
                  color="#FFFFFF"
                  style={{ marginRight: 10 }}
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
                size={24}
                color="#FFFFFF"
              />
            </TouchableOpacity>

            {expandedSections[section.title] &&
              section.items.map((item) => (
                <DrawerItem
                  key={item.route}
                  label={item.label}
                  labelStyle={styles.drawerLabel}
                  activeTintColor="#E53935"
                  inactiveTintColor="#FFFFFF"
                  icon={({ color, size }) => (
                    <MaterialCommunityIcons
                      name={item.icon}
                      color={color}
                      size={size}
                    />
                  )}
                  onPress={() =>
                    props.navigation.navigate(item.route)
                  }
                />
              ))}
          </View>
        ))}
      </DrawerContentScrollView>

      <View style={styles.footer}>
        <DrawerItem
          label="Logout"
          labelStyle={styles.drawerLabel}
          inactiveTintColor="#FFFFFF"
          icon={({ color, size }) => (
            <MaterialCommunityIcons
              name="logout"
              color={color}
              size={size}
            />
          )}
          onPress={() => console.log("Logout")}
        />

        <Text style={styles.version}>
          Version 1.0
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111111",
  },

  header: {
    alignItems: "center",
    paddingTop: 25,
    paddingBottom: 18,
    paddingHorizontal: 20,
  },

  logo: {
    width: "100%",
    height: 90,
    resizeMode: "contain",
    marginBottom: 15,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "700",
    letterSpacing: 1,
  },

  subtitle: {
    color: "#888888",
    fontSize: 13,
    marginTop: 2,
  },

  separator: {
    height: 1,
    backgroundColor: "#2A2A2A",
    marginVertical: 12,
    marginHorizontal: 18,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 8,
  },

  sectionTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 1.5,
  },

  drawerLabel: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "500",
  },

  footer: {
    borderTopWidth: 1,
    borderColor: "#2A2A2A",
    paddingVertical: 10,
  },

  version: {
    color: "#777777",
    textAlign: "center",
    fontSize: 12,
    marginTop: 5,
    marginBottom: 10,
  },
}); 