import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";

import {
  useListOrders,
  useListShipments,
  useListQuotes,
  useListInventory,
} from "@dataconnect/generated/react";

export default function HomeScreen({ navigation }) {
  const { data: ordersData, isPending: loadingOrders } = useListOrders();
  const { data: shipmentsData, isPending: loadingShipments } = useListShipments();
  const { data: quotesData, isPending: loadingQuotes } = useListQuotes();
  const { data: inventoryData, isPending: loadingInventory } = useListInventory();

  const orders = ordersData?.orders ?? [];
  const shipments = shipmentsData?.shipments ?? [];
  const quotes = quotesData?.quotes ?? [];
  const inventories = inventoryData?.inventories ?? [];

  // Filter Active / Pending operational metrics
  const pendingOrders = orders.filter(
    (o) => o.status === "PENDING" || o.status === "CONFIRMED"
  );
  const activeShipments = shipments.filter(
    (s) => s.status === "PREPARING" || s.status === "IN_TRANSIT"
  );
  const pendingQuotes = quotes.filter(
    (q) => q.status === "DRAFT" || q.status === "SENT"
  );
  const inventoryAlerts = inventories.filter((i) => {
    const minStock = i.batch?.product?.minimumStock ?? 10;
    return i.quantity <= minStock || i.batch?.status === "EXPIRED";
  });

  const activeOrdersList = orders.slice(0, 4);
  const activeShipmentsList = shipments.slice(0, 4);

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING":
      case "PREPARING":
      case "DRAFT":
      case "SENT":
        return { bg: "#3E2723", text: "#FFB74D", border: "#5D4037" };
      case "CONFIRMED":
      case "IN_TRANSIT":
      case "ACCEPTED":
        return { bg: "#0D47A1", text: "#64B5F6", border: "#1565C0" };
      case "DELIVERED":
      case "SHIPPED":
        return { bg: "#1B5E20", text: "#81C784", border: "#2E7D32" };
      case "CANCELLED":
      case "REJECTED":
        return { bg: "#B71C1C", text: "#E57373", border: "#C62828" };
      default:
        return { bg: "#212121", text: "#B0BEC5", border: "#37474F" };
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.warehouseTitle}>Hospital Supply Warehouse</Text>
            <Text style={styles.subtitle}>
              Operational Dashboard & Distribution Overview
            </Text>
          </View>
        </View>

        {/* Operational Overview KPI Cards */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Operational Overview</Text>
        </View>

        <View style={styles.kpiGrid}>
          {/* Pending Orders */}
          <TouchableOpacity
            style={[styles.kpiCard, { borderColor: "#FF9800" }]}
            onPress={() => navigation.navigate("Orders")}
            activeOpacity={0.8}
          >
            <View style={styles.kpiHeaderRow}>
              <Text style={styles.kpiValue}>
                {loadingOrders ? "..." : pendingOrders.length}
              </Text>
              <MaterialCommunityIcons name="cart-outline" size={20} color="#FF9800" />
            </View>
            <Text style={styles.kpiLabel}>Pending Orders</Text>
            <Text style={styles.kpiSub}>Require Processing</Text>
          </TouchableOpacity>

          {/* Active Shipments */}
          <TouchableOpacity
            style={[styles.kpiCard, { borderColor: "#2196F3" }]}
            onPress={() => navigation.navigate("Shipment Tracking")}
            activeOpacity={0.8}
          >
            <View style={styles.kpiHeaderRow}>
              <Text style={styles.kpiValue}>
                {loadingShipments ? "..." : activeShipments.length}
              </Text>
              <MaterialCommunityIcons name="truck-delivery-outline" size={20} color="#2196F3" />
            </View>
            <Text style={styles.kpiLabel}>Active Shipments</Text>
            <Text style={styles.kpiSub}>In transit / Preparing</Text>
          </TouchableOpacity>

          {/* Pending Quotations */}
          <TouchableOpacity
            style={[styles.kpiCard, { borderColor: "#9C27B0" }]}
            onPress={() => navigation.navigate("Quotations")}
            activeOpacity={0.8}
          >
            <View style={styles.kpiHeaderRow}>
              <Text style={styles.kpiValue}>
                {loadingQuotes ? "..." : pendingQuotes.length}
              </Text>
              <MaterialCommunityIcons name="file-document-outline" size={20} color="#9C27B0" />
            </View>
            <Text style={styles.kpiLabel}>Pending Quotations</Text>
            <Text style={styles.kpiSub}>Awaiting action</Text>
          </TouchableOpacity>

          {/* Inventory Alerts */}
          <TouchableOpacity
            style={[styles.kpiCard, { borderColor: "#E53935" }]}
            onPress={() => navigation.navigate("Inventory")}
            activeOpacity={0.8}
          >
            <View style={styles.kpiHeaderRow}>
              <Text style={styles.kpiValue}>
                {loadingInventory ? "..." : inventoryAlerts.length}
              </Text>
              <MaterialCommunityIcons name="alert-circle-outline" size={20} color="#E53935" />
            </View>
            <Text style={styles.kpiLabel}>Inventory Alerts</Text>
            <Text style={styles.kpiSub}>Low stock / Expired</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions Bar */}
        <View style={styles.quickActionsContainer}>
          <Text style={styles.quickActionHeaderLabel}>QUICK ACTIONS</Text>
          <View style={styles.quickActionRow}>
            <TouchableOpacity
              style={[styles.quickActionButton, { backgroundColor: "#C62828" }]}
              onPress={() => navigation.navigate("Capture")}
            >
              <MaterialCommunityIcons name="barcode-scan" size={18} color="#FFFFFF" />
              <Text style={styles.quickActionText}>Capture</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionButton, { backgroundColor: "#1565C0" }]}
              onPress={() => navigation.navigate("CreateOrders")}
            >
              <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
              <Text style={styles.quickActionText}>New Order</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionButton, { backgroundColor: "#2E7D32" }]}
              onPress={() => navigation.navigate("Create Quotation")}
            >
              <Ionicons name="document-text-outline" size={18} color="#FFFFFF" />
              <Text style={styles.quickActionText}>New Quotation</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Active Orders List */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Orders Workflow</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Orders")}>
            <Text style={styles.seeAllText}>View All ({orders.length})</Text>
          </TouchableOpacity>
        </View>

        {loadingOrders ? (
          <ActivityIndicator color="#1565C0" style={{ marginVertical: 15 }} />
        ) : activeOrdersList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No orders registered.</Text>
          </View>
        ) : (
          activeOrdersList.map((order) => {
            const statusTheme = getStatusColor(order.status);
            return (
              <TouchableOpacity
                key={order.id}
                style={styles.listItemCard}
                onPress={() => navigation.navigate("Orders")}
              >
                <View style={styles.listCardTop}>
                  <View style={styles.numberBadgeRow}>
                    <MaterialCommunityIcons name="cart" size={16} color="#888888" />
                    <Text style={styles.itemNumberText}>{order.orderNumber}</Text>
                  </View>
                  <View
                    style={[
                      styles.statusPill,
                      { backgroundColor: statusTheme.bg, borderColor: statusTheme.border },
                    ]}
                  >
                    <Text style={[styles.statusPillText, { color: statusTheme.text }]}>
                      {order.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.destinationText}>
                  {order.hospital?.name || "Hospital Customer"}
                </Text>

                <View style={styles.listCardBottom}>
                  <Text style={styles.dateText}>
                    Date:{" "}
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString("en-ZA")
                      : "N/A"}
                  </Text>
                  <Text style={styles.totalText}>
                    R {order.total ? order.total.toFixed(2) : "0.00"}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}

        {/* Active Shipments List */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Hospital Shipments</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Shipment Tracking")}>
            <Text style={styles.seeAllText}>View All ({shipments.length})</Text>
          </TouchableOpacity>
        </View>

        {loadingShipments ? (
          <ActivityIndicator color="#1565C0" style={{ marginVertical: 15 }} />
        ) : activeShipmentsList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No shipments active.</Text>
          </View>
        ) : (
          activeShipmentsList.map((shipment) => {
            const statusTheme = getStatusColor(shipment.status);
            return (
              <TouchableOpacity
                key={shipment.id}
                style={styles.listItemCard}
                onPress={() => navigation.navigate("Shipment Tracking")}
              >
                <View style={styles.listCardTop}>
                  <View style={styles.numberBadgeRow}>
                    <MaterialCommunityIcons name="truck-delivery" size={16} color="#888888" />
                    <Text style={styles.itemNumberText}>
                      {shipment.shipmentNumber}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusPill,
                      { backgroundColor: statusTheme.bg, borderColor: statusTheme.border },
                    ]}
                  >
                    <Text style={[styles.statusPillText, { color: statusTheme.text }]}>
                      {shipment.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.destinationText}>
                  Destination: {shipment.hospital?.name || "Hospital Destination"}
                </Text>

                <View style={styles.listCardBottom}>
                  <Text style={styles.dateText}>
                    Carrier: {shipment.carrier || "Standard Dispatch"}
                  </Text>
                  <Text style={styles.dateText}>
                    Est. Delivery: {shipment.estimatedDelivery || "Pending"}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      <BottomNavigation navigation={navigation} currentScreen="Home" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111111",
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
  },

  header: {
    marginBottom: 16,
  },

  warehouseTitle: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  subtitle: {
    color: "#9E9E9E",
    fontSize: 13,
    marginTop: 2,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 18,
    marginBottom: 10,
  },

  sectionTitle: {
    color: "#EEEEEE",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  seeAllText: {
    color: "#64B5F6",
    fontSize: 13,
    fontWeight: "600",
  },

  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  kpiCard: {
    width: "48.5%",
    backgroundColor: "#1A1A1A",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
  },

  kpiHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  kpiValue: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
  },

  kpiLabel: {
    color: "#E0E0E0",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 8,
  },

  kpiSub: {
    color: "#757575",
    fontSize: 11,
    marginTop: 2,
  },

  quickActionsContainer: {
    backgroundColor: "#181818",
    borderRadius: 14,
    padding: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#282828",
  },

  quickActionHeaderLabel: {
    color: "#888888",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
  },

  quickActionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  quickActionButton: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 3,
  },

  quickActionText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 12,
    marginLeft: 6,
  },

  listItemCard: {
    backgroundColor: "#1A1A1A",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#282828",
  },

  listCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },

  numberBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  itemNumberText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
    marginLeft: 6,
  },

  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },

  statusPillText: {
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
  },

  destinationText: {
    color: "#BBBBBB",
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 8,
  },

  listCardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#262626",
    paddingTop: 8,
  },

  dateText: {
    color: "#757575",
    fontSize: 11,
  },

  totalText: {
    color: "#81C784",
    fontSize: 13,
    fontWeight: "700",
  },

  emptyContainer: {
    backgroundColor: "#1A1A1A",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#282828",
  },

  emptyText: {
    color: "#757575",
    fontSize: 13,
  },
});