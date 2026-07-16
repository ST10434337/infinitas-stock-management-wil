import React from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import BottomNavigation from "../components/BottomNavigation";

const invoices = [
  {
    id: 1,
    invoiceNumber: "INV-1001",
    client: "Netcare Hospital",
    date: "22 Jul 2026",
    amount: "R245 000",
    status: "Paid",
    color: "#4CAF50",
  },
  {
    id: 2,
    invoiceNumber: "INV-1002",
    client: "Life Healthcare",
    date: "23 Jul 2026",
    amount: "R118 750",
    status: "Pending",
    color: "#FF9800",
  },
  {
    id: 3,
    invoiceNumber: "INV-1003",
    client: "Mediclinic",
    date: "24 Jul 2026",
    amount: "R81 300",
    status: "Overdue",
    color: "#D32F2F",
  },
];

export default function InvoicesScreen({ navigation }) {

  return (

  <SafeAreaView style={styles.container}>

    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
    >

      {/* Header */}

      <View style={styles.header}>

        <View>

          <Text style={styles.title}>
            Invoices
          </Text>

          <Text style={styles.subtitle}>
            Manage customer invoices
          </Text>

        </View>

        <TouchableOpacity
          style={styles.addInvoiceButton}
          onPress={() => navigation.navigate("Create Invoice")}
        >

          <MaterialCommunityIcons
            name="plus-circle-outline"
            size={22}
            color="#FFFFFF"
          />

          <Text style={styles.addInvoiceText}>
            Add New Invoice
          </Text>

        </TouchableOpacity>

      </View>

      {/* Search */}

      <View style={styles.searchContainer}>

        <MaterialCommunityIcons
          name="magnify"
          size={24}
          color="#888888"
        />

        <TextInput
          placeholder="Search invoice or client..."
          placeholderTextColor="#777777"
          style={styles.searchInput}
        />

      </View>

      {/* Dashboard Cards */}

      <View style={styles.summaryCard}>

        <MaterialCommunityIcons
          name="receipt"
          size={40}
          color="#42A5F5"
        />

        <Text style={styles.summaryNumber}>
          {invoices.length}
        </Text>

        <Text style={styles.summaryText}>
          Total Invoices
        </Text>

      </View>

      <View style={styles.summaryCard}>

        <MaterialCommunityIcons
          name="cash-check"
          size={40}
          color="#4CAF50"
        />

        <Text style={styles.summaryNumber}>
          R445 050
        </Text>

        <Text style={styles.summaryText}>
          Paid Invoices
        </Text>

      </View>

      <View style={styles.summaryCard}>

        <MaterialCommunityIcons
          name="clock-outline"
          size={40}
          color="#FF9800"
        />

        <Text style={styles.summaryNumber}>
          4
        </Text>

        <Text style={styles.summaryText}>
          Outstanding
        </Text>

      </View>

      {/* Invoice Cards */}

      {invoices.map((invoice) => (

        <View
          key={invoice.id}
          style={styles.card}
        >

          <View style={styles.headerRow}>

            <Text style={styles.invoiceNumber}>
              {invoice.invoiceNumber}
            </Text>

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: invoice.color },
              ]}
            >

              <Text style={styles.statusText}>
                {invoice.status}
              </Text>

            </View>

          </View>

          <Text style={styles.label}>
            Client
          </Text>

          <Text style={styles.value}>
            {invoice.client}
          </Text>

          <Text style={styles.label}>
            Invoice Date
          </Text>

          <Text style={styles.value}>
            {invoice.date}
          </Text>

          <Text style={styles.label}>
            Amount
          </Text>

          <Text style={styles.amount}>
            {invoice.amount}
          </Text>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.viewButton}
            onPress={() =>
              navigation.navigate("View Invoice Details", {
                invoice,
              })
            }
          >

            <Text style={styles.viewButtonText}>
              View Details
            </Text>

            <MaterialCommunityIcons
              name="arrow-right"
              size={20}
              color="#4DA3FF"
            />

          </TouchableOpacity>

        </View>

      ))}

    </ScrollView>

    <BottomNavigation
      navigation={navigation}
      currentScreen="Invoices"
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

  /* ---------- Header ---------- */

  header: {
    marginTop: 25,
    marginBottom: 30,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "700",
  },

  subtitle: {
    color: "#9E9E9E",
    fontSize: 15,
    marginTop: 6,
    marginBottom: 24,
  },

  addInvoiceButton: {
    backgroundColor: "#1565C0",
    height: 56,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },

  addInvoiceText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 10,
  },

  /* ---------- Search ---------- */

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E1E1E",
    borderRadius: 16,
    height: 58,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#2F2F2F",
    marginBottom: 18,
  },

  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 16,
    marginLeft: 12,
  },

  /* ---------- Dashboard ---------- */

  summaryCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#2F2F2F",
    alignItems: "center",
  },

  summaryNumber: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "700",
    marginTop: 10,
  },

  summaryText: {
    color: "#AAAAAA",
    fontSize: 15,
    marginTop: 6,
  },

  /* ---------- Invoice Card ---------- */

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
    alignItems: "center",
    marginBottom: 16,
  },

  invoiceNumber: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "700",
    flex: 1,
    marginRight: 10,
  },

  statusBadge: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },

  statusText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  label: {
    color: "#888888",
    fontSize: 13,
    marginTop: 10,
  },

  value: {
    color: "#FFFFFF",
    fontSize: 16,
    marginTop: 4,
    fontWeight: "600",
  },

  amount: {
    color: "#4CAF50",
    fontSize: 22,
    fontWeight: "700",
    marginTop: 6,
  },

  divider: {
    height: 1,
    backgroundColor: "#333333",
    marginVertical: 18,
  },

  viewButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  viewButtonText: {
    color: "#4DA3FF",
    fontSize: 16,
    fontWeight: "600",
    marginRight: 8,
  },

});