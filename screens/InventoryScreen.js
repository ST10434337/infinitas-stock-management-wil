import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

const inventory = [
  {
    id: 1,
    name: "Dell Latitude 7440",
    sku: "LT-001",
    warehouse: "Warehouse A",
    quantity: 125,
    status: "In Stock",
    color: "#4CAF50",
  },
  {
    id: 2,
    name: "HP EliteBook 850",
    sku: "HP-015",
    warehouse: "Warehouse B",
    quantity: 8,
    status: "Low Stock",
    color: "#FF9800",
  },
  {
    id: 3,
    name: "Lenovo ThinkPad X1",
    sku: "LN-210",
    warehouse: "Warehouse A",
    quantity: 0,
    status: "Out of Stock",
    color: "#F44336",
  },
];


export default function InventoryScreen() {
  return (
    <SafeAreaView style={styles.container}>

      <ScrollView showsVerticalScrollIndicator={false}>

        <Text style={styles.title}>
          Inventory
        </Text>

        <Text style={styles.subtitle}>
          Manage inventory items
        </Text>

        {/* Search */}

        <View style={styles.searchContainer}>

          <MaterialCommunityIcons
            name="magnify"
            size={24}
            color="#888888"
          />

          <TextInput
            placeholder="Search by name, SKU or barcode..."
            placeholderTextColor="#777777"
            style={styles.searchInput}
          />

        </View>

        {/* Dashboard Statistics */}

<ScrollView
  horizontal
  showsHorizontalScrollIndicator={false}
  contentContainerStyle={styles.statsContainer}
>

  <View style={styles.statCard}>

    <MaterialCommunityIcons
      name="package-variant"
      size={34}
      color="#4CAF50"
    />

    <Text style={styles.statValue}>
      1248
    </Text>

    <Text style={styles.statLabel}>
      Total Items
    </Text>

  </View>

  <View style={styles.statCard}>

    <MaterialCommunityIcons
      name="warehouse"
      size={34}
      color="#42A5F5"
    />

    <Text style={styles.statValue}>
      5
    </Text>

    <Text style={styles.statLabel}>
      Warehouses
    </Text>

  </View>

  <View style={styles.statCard}>

    <MaterialCommunityIcons
      name="alert"
      size={34}
      color="#FF9800"
    />

    <Text style={styles.statValue}>
      3
    </Text>

    <Text style={styles.statLabel}>
      Low Stock
    </Text>

  </View>

</ScrollView>

        {/* Low Stock Banner */}

       <View style={styles.alertBanner}>

  <MaterialCommunityIcons
    name="alert-circle"
    size={26}
    color="#FF9800"
  />

  <View style={{ marginLeft: 12 }}>

    <Text style={styles.alertTitle}>
      3 Items Running Low
    </Text>

    <Text style={styles.alertSubtitle}>
      Restocking recommended
    </Text>

  </View>

</View>

{/* Filter Buttons */}

<View style={styles.filterRow}>

  <TouchableOpacity style={styles.filterButton}>

    <MaterialCommunityIcons
      name="filter-variant"
      size={18}
      color="#CCCCCC"
    />

    <Text style={styles.filterText}>
      Status
    </Text>

    <MaterialCommunityIcons
      name="chevron-down"
      size={20}
      color="#CCCCCC"
    />

  </TouchableOpacity>

  <TouchableOpacity style={styles.filterButton}>

    <MaterialCommunityIcons
      name="shape-outline"
      size={18}
      color="#CCCCCC"
    />

    <Text style={styles.filterText}>
      Category
    </Text>

    <MaterialCommunityIcons
      name="chevron-down"
      size={20}
      color="#CCCCCC"
    />

  </TouchableOpacity>

</View>

{/* Inventory List */}

{inventory.map((item) => (

  <TouchableOpacity
    key={item.id}
    style={styles.inventoryCard}
    activeOpacity={0.9}
  >

    {/* Header */}

    <View style={styles.cardHeader}>

      <Text style={styles.itemName}>
        {item.name}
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

    <Text style={styles.itemDetail}>
      SKU: {item.sku}
    </Text>

    <Text style={styles.itemDetail}>
      Warehouse: {item.warehouse}
    </Text>

    <View style={styles.bottomRow}>

      <Text style={styles.quantity}>
        Qty: {item.quantity}
      </Text>

      <MaterialCommunityIcons
        name="chevron-right"
        size={26}
        color="#AAAAAA"
      />

    </View>

  </TouchableOpacity>

))}



<TouchableOpacity
    style={styles.fab}
    activeOpacity={0.8}
>

    <MaterialCommunityIcons
        name="plus"
        size={34}
        color="#FFFFFF"
    />

</TouchableOpacity>

    </ScrollView>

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
    letterSpacing: 1,
  },

  subtitle: {
    color: "#9E9E9E",
    fontSize: 16,
    marginTop: 6,
    marginBottom: 25,
  },

  /* Search */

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

  /* Dashboard Statistics */

  statsContainer: {
    paddingBottom: 20,
    paddingRight: 10,
  },

  statCard: {
    width: 150,
    height: 140,
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    marginRight: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2F2F2F",
    elevation: 5,
  },

  statValue: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "700",
    marginTop: 10,
  },

  statLabel: {
    color: "#AAAAAA",
    marginTop: 8,
    fontSize: 15,
  },

  /* Alert Banner */

  alertBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF3CD",
    borderRadius: 14,
    borderLeftWidth: 6,
    borderLeftColor: "#FFC107",
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 22,
    elevation: 3,
  },

  alertTitle: {
    color: "#5F370E",
    fontSize: 16,
    fontWeight: "700",
  },

  alertSubtitle: {
    color: "#7A5A00",
    fontSize: 13,
    marginTop: 3,
  },

  /* Filters */

  filterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },

  filterButton: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#2F2F2F",
  },

  filterText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  /* Inventory Card */

  inventoryCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#2F2F2F",
    elevation: 4,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  itemName: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    flex: 1,
  },

  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 18,
  },

  statusText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  itemDetail: {
    color: "#BBBBBB",
    fontSize: 14,
    marginBottom: 6,
  },

  bottomRow: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  quantity: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },

  /* Floating Action Button */

  fab: {
    position: "absolute",
    right: 24,
    bottom: 115,
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#D32F2F",
    justifyContent: "center",
    alignItems: "center",
    elevation: 10,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.35,
    shadowRadius: 6,
  },

});