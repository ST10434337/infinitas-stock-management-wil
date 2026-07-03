import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";

const cards = [
  {
    title: "Capture",
    icon: "barcode-scan",
    screen: "Capture",
    color: "#D32F2F",
  },
  {
    title: "Inventory",
    icon: "package-variant",
    screen: "Inventory",
    color: "#262626",
  },
  {
    title: "Orders",
    icon: "cart",
    screen: "Orders",
    color: "#262626",
  },
  {
    title: "Quotations",
    icon: "file-document-outline",
    screen: "Quotations",
    color: "#262626",
  },
  {
    title: "Invoices",
    icon: "receipt",
    screen: "Invoices",
    color: "#262626",
  },
  {
    title: "Traceability",
    icon: "barcode-search",
    screen: "Product Traceability",
    color: "#262626",
  },
  {
    title: "Shipment",
    icon: "truck-delivery",
    screen: "Shipment Tracking",
    color: "#262626",
  },
  {
    title: "Valuation",
    icon: "chart-line",
    screen: "Valuation Report",
    color: "#262626",
  },
  {
    title: "User Management",
    icon: "account-group",
    screen: "User Management",
    color: "#262626",
  },
];

export default function HomeScreen({ navigation }) {
  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "bottom"]}
    >
      <View>

        <Text style={styles.title}>Home</Text>

        <Text style={styles.subtitle}>
          Inventory Management System
        </Text>

        <View style={styles.grid}>

          {cards.map((card) => (

            <TouchableOpacity
              key={card.title}
              activeOpacity={0.85}
              style={[
                styles.card,
                { backgroundColor: card.color },
              ]}
              onPress={() => navigation.navigate(card.screen)}
            >

              <MaterialCommunityIcons
                name={card.icon}
                size={56}
                color="#FFFFFF"
              />

              <Text style={styles.cardTitle}>
                {card.title}
              </Text>

            </TouchableOpacity>

          ))}

        </View>

      </View>

      <BottomNavigation
    page={1}
    totalPages={9}
    onPrevious={() => {}}
    onNext={() => navigation.navigate("Capture")}
/>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#111111",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 15,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 4,
  },

  subtitle: {
    color: "#9E9E9E",
    fontSize: 17,
    marginBottom: 28,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  card: {
    width: "30.5%",
    height: 150,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,

    borderWidth: 1,
    borderColor: "#303030",

    elevation: 6,
  },

  cardTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 16,
    paddingHorizontal: 6,
  },

  bottomBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    borderTopWidth: 1,
    borderTopColor: "#2B2B2B",

    paddingTop: 18,
    paddingHorizontal: 30,

    marginBottom: 18,
  },

  pageIndicator: {
    flexDirection: "row",
    alignItems: "center",
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#777777",
    marginHorizontal: 5,
  },

  activeDot: {
    backgroundColor: "#D32F2F",
  },

});