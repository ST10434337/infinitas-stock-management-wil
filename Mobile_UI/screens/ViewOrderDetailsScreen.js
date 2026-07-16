import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

export default function ViewOrderDetailsScreen({
  navigation,
  route,
}) {
  const order = route.params?.order;

  if (!order) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          No order information available.
        </Text>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back-outline"
            size={22}
            color="#FFFFFF"
          />

          <Text style={styles.backButtonText}>
            Back to Orders
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "Delivered":
        return "#16A34A";

      case "Shipped":
        return "#2563EB";

      case "Processing":
        return "#F59E0B";

      case "Pending":
        return "#6B7280";

      default:
        return "#6B7280";
    }
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back"
            size={26}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        <Text style={styles.title}>
          Order Details
        </Text>

        <View style={{ width: 26 }} />
      </View>

      {/* Status */}

      <View style={styles.statusContainer}>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: getStatusColor(
                order.status
              ),
            },
          ]}
        >
          <Text style={styles.statusText}>
            {order.status}
          </Text>
        </View>
      </View>

      {/* Customer */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Customer Information
        </Text>

        <DetailRow
          label="Hospital"
          value={order.hospital}
        />

        <DetailRow
          label="Sales Representative"
          value={order.salesRep}
        />
      </View>

      {/* Order */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Order Information
        </Text>

        <DetailRow
          label="Order Number"
          value={order.orderNumber}
        />

        <DetailRow
          label="Order Date"
          value={order.date}
        />

        <DetailRow
          label="Items"
          value={`${order.items}`}
        />

        <DetailRow
          label="Total"
          value={order.total}
        />

        <DetailRow
          label="Status"
          value={order.status}
        />
      </View>

      {/* Shipping */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Shipping Information
        </Text>

        <DetailRow
          label="Warehouse"
          value="Johannesburg Warehouse"
        />

        <DetailRow
          label="Courier"
          value="Medical Express Logistics"
        />

        <DetailRow
          label="Tracking"
          value="TRK-784563221"
        />

        <DetailRow
          label="Estimated Delivery"
          value="07 Jun 2026"
        />
      </View>

      {/* Notes */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Notes
        </Text>

        <Text style={styles.notes}>
          This order contains specialised
          cardiovascular equipment requiring
          temperature-controlled transport and
          signature upon delivery.
        </Text>
      </View>

      {/* Buttons */}

      <TouchableOpacity
        style={styles.editButton}
        onPress={() => alert("Edit Order")}
      >
        <Ionicons
          name="create-outline"
          size={22}
          color="#FFFFFF"
        />

        <Text style={styles.buttonText}>
          Edit Order
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons
          name="arrow-back-outline"
          size={22}
          color="#FFFFFF"
        />

        <Text style={styles.buttonText}>
          Back to Orders
        </Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function DetailRow({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>
        {label}
      </Text>

      <Text style={styles.value}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111111",
    padding: 20,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "700",
  },

  statusContainer: {
    alignItems: "center",
    marginBottom: 20,
  },

  statusBadge: {
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },

  statusText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },

  card: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#2F2F2F",
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 18,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  label: {
    color: "#AAAAAA",
    fontSize: 15,
    fontWeight: "600",
  },

  value: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "500",
    maxWidth: "55%",
    textAlign: "right",
  },

  notes: {
    color: "#DDDDDD",
    lineHeight: 24,
    fontSize: 15,
  },

  editButton: {
    backgroundColor: "#D32F2F",
    height: 58,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    marginTop: 10,
  },

  backButton: {
    backgroundColor: "#1565C0",
    height: 58,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    marginTop: 16,
    marginBottom: 20,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    marginLeft: 10,
  },

  emptyContainer: {
    flex: 1,
    backgroundColor: "#111111",
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },

  emptyText: {
    color: "#FFFFFF",
    fontSize: 18,
    marginBottom: 30,
    textAlign: "center",
  },
});