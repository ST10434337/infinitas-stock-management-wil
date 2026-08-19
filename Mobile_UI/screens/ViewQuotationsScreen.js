import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

export default function ViewQuotationScreen({ navigation, route }) {
  const quotation = route.params?.quotation;

  if (!quotation) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          No quotation information available.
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

          <Text style={styles.buttonText}>
            Back to Quotations
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "ACCEPTED":
        return "#16A34A";
      case "SENT":
        return "#2563EB";
      case "DRAFT":
        return "#6B7280";
      case "REJECTED":
        return "#DC2626";
      default:
        return "#6B7280";
    }
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.title}>Quotation Details</Text>

        <View style={{ width: 26 }} />
      </View>

      <View style={styles.statusContainer}>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(quotation.status) },
          ]}
        >
          <Text style={styles.statusText}>
            {quotation.status}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Client Information
        </Text>

        <DetailRow
          label="Hospital"
          value={quotation.hospital?.name || "N/A"}
        />

        <DetailRow
          label="Created By"
          value={
            `${quotation.createdBy?.firstName || ""} ${quotation.createdBy?.lastName || ""}`.trim() ||
            "N/A"
          }
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Quotation Information
        </Text>

        <DetailRow
          label="Status"
          value={quotation.status || "N/A"}
        />

        <DetailRow
          label="Created"
          value={
            quotation.createdAt
              ? new Date(quotation.createdAt).toLocaleDateString()
              : "N/A"
          }
        />

        <DetailRow
          label="Subtotal"
          value={`R ${quotation.subtotal?.toLocaleString() || "0.00"}`}
        />

        <DetailRow
          label="Tax"
          value={`R ${quotation.tax?.toLocaleString() || "0.00"}`}
        />

        <DetailRow
          label="Total"
          value={`R ${quotation.total?.toLocaleString() || "0.00"}`}
        />
      </View>

      <TouchableOpacity
        style={styles.editButton}
        onPress={() => alert("Edit Quotation")}
      >
        <Ionicons
          name="create-outline"
          size={22}
          color="#FFFFFF"
        />

        <Text style={styles.buttonText}>
          Edit Quotation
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
          Back to Quotations
        </Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function DetailRow({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>

      <Text style={styles.value}>{value}</Text>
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
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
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