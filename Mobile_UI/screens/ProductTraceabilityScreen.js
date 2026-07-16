import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import {MaterialCommunityIcons, Ionicons,} from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";

const products = [
  {
    id: 1,
    productName: "Cardiac Stent",
    nappi: "123456789",
    batch: "BATCH-001",
    lot: "LOT-2026-01",
    supplier: "Medtronic",
    warehouse: "Johannesburg Warehouse",
    expiry: "31 Dec 2027",
    status: "Available",
    color: "#4CAF50",
  },
  {
    id: 2,
    productName: "IV Catheter",
    nappi: "987654321",
    batch: "BATCH-014",
    lot: "LOT-2026-07",
    supplier: "B. Braun",
    warehouse: "Cape Town Warehouse",
    expiry: "15 Aug 2027",
    status: "Low Stock",
    color: "#FF9800",
  },
  {
    id: 3,
    productName: "Heart Valve",
    nappi: "456123789",
    batch: "BATCH-020",
    lot: "LOT-2025-22",
    supplier: "Edwards Lifesciences",
    warehouse: "Durban Warehouse",
    expiry: "12 Jan 2028",
    status: "Available",
    color: "#4CAF50",
  },
];

export default function ProductTraceabilityScreen({ navigation }) {

  return (

    <SafeAreaView style={styles.container}>

      <ScrollView showsVerticalScrollIndicator={false}>

        <Text style={styles.title}>
          Product Traceability
        </Text>

        <Text style={styles.subtitle}>
          Track medical products by NAPPI or Batch Number
        </Text>

        {/* Search */}

        <View style={styles.searchContainer}>

          <MaterialCommunityIcons
            name="magnify"
            size={24}
            color="#888888"
          />

          <TextInput
            placeholder="Search by Product, NAPPI or Batch..."
            placeholderTextColor="#777777"
            style={styles.searchInput}
          />

        </View>

        {products.map((item) => (

          <View
            key={item.id}
            style={styles.card}
          >

            <View style={styles.headerRow}>

              <Text style={styles.productName}>
                {item.productName}
              </Text>

              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: item.color },
                ]}
              >
                <Text style={styles.statusText}>
                  {item.status}
                </Text>
              </View>

            </View>

            <Text style={styles.label}>NAPPI Code</Text>
            <Text style={styles.value}>{item.nappi}</Text>

            <Text style={styles.label}>Batch Number</Text>
            <Text style={styles.value}>{item.batch}</Text>

            <Text style={styles.label}>Lot Number</Text>
            <Text style={styles.value}>{item.lot}</Text>

            <Text style={styles.label}>Supplier</Text>
            <Text style={styles.value}>{item.supplier}</Text>

            <Text style={styles.label}>Warehouse</Text>
            <Text style={styles.value}>{item.warehouse}</Text>

            <Text style={styles.label}>Expiry Date</Text>
            <Text style={styles.value}>{item.expiry}</Text>

          </View>

        ))}

        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => navigation.navigate("Home")}
        >
                                
          <Ionicons
            name="home-outline"
            size={22}
            color="#FFFFFF"
          />
                                
          <Text style={styles.homeButtonText}>
            Back to Home
          </Text>
                                
        </TouchableOpacity>
        
      </ScrollView>

      <BottomNavigation
        navigation={navigation}
        currentScreen="Product Traceability"
      />
      
    </SafeAreaView>

  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#111111",
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "700",
  },

  subtitle: {
    color: "#AAAAAA",
    fontSize: 16,
    marginTop: 6,
    marginBottom: 25,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E1E1E",
    borderRadius: 14,
    paddingHorizontal: 15,
    height: 55,
    borderWidth: 1,
    borderColor: "#2F2F2F",
    marginBottom: 20,
  },

  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 16,
    marginLeft: 10,
  },

  card: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#2F2F2F",
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 18,
  },

  productName: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    paddingRight: 12,
  },

  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },

  statusText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 12,
  },

  label: {
    color: "#888888",
    fontSize: 13,
    textTransform: "uppercase",
    marginTop: 12,
  },

  value: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 4,
  },

  homeButton: {
    backgroundColor: "#1565C0",
    height: 58,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    marginTop: 15,
    marginBottom: 110,
  },

  homeButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 10,
  }

});