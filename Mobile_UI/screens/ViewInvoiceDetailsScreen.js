import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

export default function ViewInvoiceDetailsScreen({
  route,
  navigation,
}) {
  const { invoice } = route.params;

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
          Invoice Details
        </Text>

        <View style={{ width: 26 }} />

      </View>

      {/* Invoice Information */}

      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          Invoice Information
        </Text>

        <DetailRow
          label="Invoice Number"
          value={invoice.invoiceNumber}
        />

        <DetailRow
          label="Client"
          value={invoice.client}
        />

        <DetailRow
          label="Invoice Date"
          value={invoice.date}
        />

        <DetailRow
          label="Status"
          value={invoice.status}
        />

        <DetailRow
          label="Invoice Amount"
          value={invoice.amount}
          highlight
        />

      </View>

      {/* Payment */}

      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          Payment Information
        </Text>

        <DetailRow
          label="Payment Terms"
          value="30 Days"
        />

        <DetailRow
          label="VAT"
          value="15%"
        />

        <DetailRow
          label="Currency"
          value="South African Rand (ZAR)"
        />

        <DetailRow
          label="Payment Method"
          value="Electronic Funds Transfer"
        />

      </View>

      {/* Notes */}

      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          Notes
        </Text>

        <Text style={styles.notes}>
          Invoice generated for specialised medical
          equipment supplied to the customer.
          Payment is due within the agreed payment
          period.
        </Text>

      </View>

      {/* Back Button */}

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
          Back to Invoices
        </Text>

      </TouchableOpacity>

    </ScrollView>
  );
}

/* ---------- Reusable Detail Row ---------- */

function DetailRow({
  label,
  value,
  highlight = false,
}) {
  return (
    <View style={styles.detailRow}>

      <Text style={styles.detailLabel}>
        {label}
      </Text>

      <Text
        style={[
          styles.detailValue,
          highlight && styles.highlightValue,
        ]}
      >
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
    marginBottom: 25,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "700",
  },

  card: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#2F2F2F",
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 18,
  },

  detailRow: {
    marginBottom: 18,
  },

  detailLabel: {
    color: "#888888",
    fontSize: 13,
    marginBottom: 5,
  },

  detailValue: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },

  highlightValue: {
    color: "#4CAF50",
    fontSize: 22,
    fontWeight: "700",
  },

  notes: {
    color: "#CCCCCC",
    fontSize: 15,
    lineHeight: 24,
  },

  backButton: {
    backgroundColor: "#444444",
    height: 60,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 40,
  },

  backButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    marginLeft: 10,
  },

});