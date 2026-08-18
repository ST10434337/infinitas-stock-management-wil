import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";

import {
  useListInventory,
  useListOrders,
  useListShipments,
} from "@dataconnect/generated/react";

export default function AnalyticsScreen({ navigation }) {

  const {
    data: inventoryData,
    isPending: inventoryPending,
    error: inventoryError,
  } = useListInventory();

  const {
    data: ordersData,
    isPending: ordersPending,
    error: ordersError,
  } = useListOrders();

  const {
    data: shipmentsData,
    isPending: shipmentsPending,
    error: shipmentsError,
  } = useListShipments();

  const inventory = inventoryData?.inventories ?? [];
  const orders = ordersData?.orders ?? [];
  const shipments = shipmentsData?.shipments ?? [];

  const totalInventoryItems = inventory.reduce(
    (total, item) => total + (item?.quantity ?? 0),
    0
  );

  const inventoryValue = inventory.reduce(
    (total, item) =>
      total +
      (item?.quantity ?? 0) *
        (item?.batch?.landedCost ?? 0),
    0
  );

  const warehouses = new Set(
    inventory
      .map((item) => item?.location?.name)
      .filter(Boolean)
  ).size;

  const inStock = inventory.filter((item) => {
    const quantity = item?.quantity ?? 0;
    const minimumStock =
      item?.batch?.product?.minimumStock ?? 0;

    return quantity > minimumStock;
  }).length;

  const lowStock = inventory.filter((item) => {
    const quantity = item?.quantity ?? 0;
    const minimumStock =
      item?.batch?.product?.minimumStock ?? 0;

    return quantity > 0 && quantity <= minimumStock;
  }).length;

  const outOfStock = inventory.filter(
    (item) => (item?.quantity ?? 0) === 0
  ).length;

  const totalInventoryRecords = inventory.length;

  const deliveredShipments = shipments.filter(
    (shipment) =>
      String(shipment?.status).toUpperCase() === "DELIVERED"
  ).length;

  const totalOrderValue = orders.reduce(
    (total, order) => total + (order?.total ?? 0),
    0
  );

  const totalStockItems =
    inStock + lowStock + outOfStock;

  const inStockPercentage =
    totalStockItems > 0
      ? Math.round((inStock / totalStockItems) * 100)
      : 0;

  const lowStockPercentage =
    totalStockItems > 0
      ? Math.round((lowStock / totalStockItems) * 100)
      : 0;

  const outOfStockPercentage =
    totalStockItems > 0
      ? Math.round((outOfStock / totalStockItems) * 100)
      : 0;

  const isPending =
    inventoryPending ||
    ordersPending ||
    shipmentsPending;

  const error =
    inventoryError ||
    ordersError ||
    shipmentsError;

  if (isPending) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loadingText}>
          Loading analytics...
        </Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>
          {error.message}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >

        <Text style={styles.title}>
          Analytics
        </Text>

        <Text style={styles.subtitle}>
          Live inventory and operational overview
        </Text>

        {/* Summary Cards */}

        <View style={styles.card}>

          <MaterialCommunityIcons
            name="package-variant"
            size={40}
            color="#4CAF50"
          />

          <Text style={styles.number}>
            {totalInventoryItems.toLocaleString()}
          </Text>

          <Text style={styles.label}>
            Total Inventory Units
          </Text>

        </View>

        <View style={styles.card}>

          <MaterialCommunityIcons
            name="cash-multiple"
            size={40}
            color="#42A5F5"
          />

          <Text style={styles.number}>
            R{" "}
            {inventoryValue.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>

          <Text style={styles.label}>
            Inventory Value
          </Text>

        </View>

        <View style={styles.card}>

          <MaterialCommunityIcons
            name="warehouse"
            size={40}
            color="#FF9800"
          />

          <Text style={styles.number}>
            {warehouses}
          </Text>

          <Text style={styles.label}>
            Warehouses
          </Text>

        </View>

        {/* Inventory Status */}

        <View style={styles.reportCard}>

          <Text style={styles.sectionTitle}>
            Inventory Status
          </Text>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>
              In Stock
            </Text>

            <Text style={styles.rowValue}>
              {inStockPercentage}%
            </Text>
          </View>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${inStockPercentage}%`,
                  backgroundColor: "#4CAF50",
                },
              ]}
            />
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>
              Low Stock
            </Text>

            <Text style={styles.rowValue}>
              {lowStockPercentage}%
            </Text>
          </View>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${lowStockPercentage}%`,
                  backgroundColor: "#FF9800",
                },
              ]}
            />
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>
              Out of Stock
            </Text>

            <Text style={styles.rowValue}>
              {outOfStockPercentage}%
            </Text>
          </View>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${outOfStockPercentage}%`,
                  backgroundColor: "#D32F2F",
                },
              ]}
            />
          </View>

        </View>

        {/* Operational Activity */}

        <View style={styles.reportCard}>

          <Text style={styles.sectionTitle}>
            Operational Activity
          </Text>

          <View style={styles.infoRow}>

            <Text style={styles.infoLabel}>
              Inventory Records
            </Text>

            <Text style={styles.infoValue}>
              {totalInventoryRecords.toLocaleString()}
            </Text>

          </View>

          <View style={styles.infoRow}>

            <Text style={styles.infoLabel}>
              Orders
            </Text>

            <Text style={styles.infoValue}>
              {orders.length.toLocaleString()}
            </Text>

          </View>

          <View style={styles.infoRow}>

            <Text style={styles.infoLabel}>
              Delivered Shipments
            </Text>

            <Text style={styles.infoValue}>
              {deliveredShipments.toLocaleString()}
            </Text>

          </View>

          <View style={styles.infoRow}>

            <Text style={styles.infoLabel}>
              Total Order Value
            </Text>

            <Text style={styles.infoValueGreen}>
              R{" "}
              {totalOrderValue.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Text>

          </View>

        </View>

      </ScrollView>

      <BottomNavigation
        navigation={navigation}
        currentScreen="Analytics"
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

  content: {
    paddingBottom: 100,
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

  loadingText: {
    color: "#FFFFFF",
    fontSize: 16,
  },

  errorText: {
    color: "#F44336",
    fontSize: 16,
  },

  card: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 25,
    alignItems: "center",
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#2F2F2F",
  },

  number: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "700",
    marginTop: 12,
    textAlign: "center",
  },

  label: {
    color: "#AAAAAA",
    fontSize: 16,
    marginTop: 8,
  },

  reportCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#2F2F2F",
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    marginBottom: 6,
  },

  rowLabel: {
    color: "#FFFFFF",
    fontSize: 15,
  },

  rowValue: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  progressBackground: {
    height: 10,
    backgroundColor: "#333333",
    borderRadius: 6,
    marginBottom: 14,
    overflow: "hidden",
  },

  progressFill: {
    height: 10,
    borderRadius: 6,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },

  infoLabel: {
    color: "#BBBBBB",
    fontSize: 16,
  },

  infoValue: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  infoValueGreen: {
    color: "#4CAF50",
    fontSize: 16,
    fontWeight: "700",
  },

});