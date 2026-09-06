import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
} from "react-native";

import {MaterialCommunityIcons,Ionicons,} from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import BottomNavigation from "../components/BottomNavigation";
import { useListInventory } from "@dataconnect/generated/react";
import {isBatchUsable} from "../src/services/stockService";

export default function InventoryScreen({ navigation }) {
 const {
        data,
        isPending,
        error
    } = useListInventory();

    const inventory =
          data?.inventories?.map((item) => {
            const isUsable = isBatchUsable(item?.batch);
            const status = !isUsable
                ? "Blocked / Expired"
                : (item?.quantity ?? 0) === 0
                    ? "Out of Stock"
                    : (item?.quantity ?? 0) <= (item?.batch?.product?.minimumStock ?? 0)
                        ? "Low Stock"
                        : "In Stock";

            const color = !isUsable
                ? "#D32F2F"
                : (item?.quantity ?? 0) === 0
                    ? "#F44336"
                    : (item?.quantity ?? 0) <= (item?.batch?.product?.minimumStock ?? 0)
                        ? "#FFC107"
                        : "#4CAF50";

            return {
            id: item?.batch?.batchNumber ?? Math.random().toString(),

            productName: item?.batch?.product?.name ?? "Unknown Product",

            manufacturer: item?.batch?.product?.manufacturer?.name ?? "N/A",

            nappiCode: item?.batch?.product?.nappiCode ?? "-",

            sku: item?.batch?.product?.sku ?? "N/A",

            warehouse: item?.location?.name ?? "Main Warehouse",

            quantity: item?.quantity ?? 0,

            minimumStock: item?.batch?.product?.minimumStock ?? 0,

            unitPrice: item?.batch?.landedCost ?? 0,

            expiryDate: item?.batch?.expiryDate ?? "-",

            description: item?.batch?.product?.description ?? "",
            status,
            color,
            isUsable,
            };
          }) ?? [];
    const totalItems = inventory.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const warehouses = new Set(
        inventory.map((item) => item.warehouse)
    ).size;

    const lowStockItems = inventory.filter(
        (item) => item.status === "Low Stock"
    ).length;

    if (isPending) {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={{ color: "#fff" }}>Loading...</Text>
            </SafeAreaView>
        );
    }

    if (error) {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={{ color: "red" }}>
                    {error.message}
                </Text>
            </SafeAreaView>
        );
    }

  return (
    <SafeAreaView style={styles.container}>

      <ScrollView showsVerticalScrollIndicator={false}>

        <Text style={styles.title}>
          Inventory
        </Text>

        <Text style={styles.subtitle}>
          Manage inventory items
        </Text>

        <TouchableOpacity
          style={styles.addInventoryButton}
          onPress={() => navigation.navigate("Create Inventory")}
        >
          <Ionicons
            name="add-circle-outline"
            size={22}
            color="#FFFFFF"
          />

          <Text style={styles.addInventoryText}>
            Add Inventory Item
          </Text>

        </TouchableOpacity>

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
      {totalItems.toLocaleString()}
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
      {warehouses}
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
      {lowStockItems}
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
      {lowStockItems} Items Running Low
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

    <View style={styles.cardHeader}>

      <Text style={styles.itemName}>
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

    <Text style={styles.itemDetail}>
      Manufacturer: {item.manufacturer}
    </Text>

    <Text style={styles.itemDetail}>
      Warehouse: {item.warehouse}
    </Text>

    <Text style={styles.itemDetail}>
      SKU: {item.sku}
    </Text>

    <View style={styles.bottomRow}>

      <View>

        <Text style={styles.quantity}>
          Qty: {item.quantity}
        </Text>

        <Text style={styles.stockInfo}>
          Minimum: {item.minimumStock}
        </Text>

      </View>

      <TouchableOpacity
        style={styles.viewButton}
        onPress={() =>
          navigation.navigate("View Inventory", {
          item,
          })
        }
      >

        <Text style={styles.viewButtonText}>
          View Details
        </Text>

        <MaterialCommunityIcons
          name="chevron-right"
          size={22}
          color="#FFFFFF"
        />

      </TouchableOpacity>

    </View>

  </TouchableOpacity>

))}

<TouchableOpacity
    style={styles.fab}
    onPress={() => navigation.navigate("Create Inventory")}
>
  
    <Ionicons
        name="add"
        size={32}
        color="#FFFFFF"
    />   

</TouchableOpacity>

    </ScrollView>

<BottomNavigation
      navigation={navigation}
      currentScreen="Inventory"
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

    marginTop: 10,
    marginBottom: 28,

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
    alignItems: "flex-start",
    marginBottom: 18,
  },

  itemName: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "700",
    flex: 1,
    marginRight: 15,
    lineHeight: 28,
  },

  statusBadge: {
  minWidth: 90,

  alignItems: "center",
  justifyContent: "center",

  paddingHorizontal: 12,
  paddingVertical: 6,

  borderRadius: 20,

  marginLeft: 15,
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

  stockInfo: {
    color: "#888888",
    fontSize: 13,
    marginTop: 3,
  },

  viewButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    backgroundColor: "#2B2B2B",

    paddingHorizontal: 18,
    paddingVertical: 10,

    borderRadius: 10,

    borderWidth: 1,
    borderColor: "#3A3A3A",
},

viewButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
    marginRight: 6,
},

addInventoryButton: {
    marginTop: 30,
    marginBottom: 30,

    backgroundColor: "#1DA1F2",

    height: 56,
    borderRadius: 14,

    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
},

addInventoryText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 10,
},


});