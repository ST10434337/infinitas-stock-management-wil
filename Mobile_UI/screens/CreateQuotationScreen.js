import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";

import {
    useUpdateQuote,
    useCreateQuote,
    useUpdateQuote,
} from "@dataconnect/generated/react";
export default function CreateQuotationScreen({ navigation }) {
  const [hospital, setHospital] = useState("");
  const [salesRep, setSalesRep] = useState("");
  const [quotationDate, setQuotationDate] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [currency, setCurrency] = useState("ZAR");

    // Mutation Hooks (Destructured properly per your architecture guide)
    const { mutateAsync: upsertQuote, isPending: isUpdateQuote } = useUpdateQuote();
    const { mutateAsync: createQuote, isPending: isCreateQuote } = useCreateQuote();
    const { mutateAsync: updateQuote, isPending: isUpdateQuote } = useUpdateQuote();

    const isPending = isUpdateQuote || isCreateQuote || isUpdateQuote;
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}

      <TouchableOpacity
        style={styles.backRow}
        onPress={() => navigation.goBack()}
      >
        <Ionicons
          name="arrow-back"
          size={24}
          color="#FFFFFF"
        />

        <Text style={styles.backText}>
          New Quotation
        </Text>
      </TouchableOpacity>

      <Text style={styles.subtitle}>
        Create a quotation for a hospital or customer.
      </Text>

      {/* Card */}

      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          Quotation Details
        </Text>

        {/* Hospital */}

        <Text style={styles.label}>
          Customer / Hospital
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Select hospital"
          placeholderTextColor="#777"
          value={hospital}
          onChangeText={setHospital}
        />

        {/* Sales Rep */}

        <Text style={styles.label}>
          Sales Representative
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter representative"
          placeholderTextColor="#777"
          value={salesRep}
          onChangeText={setSalesRep}
        />

        {/* Date */}

        <Text style={styles.label}>
          Quotation Date
        </Text>

        <TextInput
          style={styles.input}
          placeholder="DD/MM/YYYY"
          placeholderTextColor="#777"
          value={quotationDate}
          onChangeText={setQuotationDate}
        />

        {/* Valid */}

        <Text style={styles.label}>
          Valid Until
        </Text>

        <TextInput
          style={styles.input}
          placeholder="DD/MM/YYYY"
          placeholderTextColor="#777"
          value={validUntil}
          onChangeText={setValidUntil}
        />

        {/* Currency */}

        <Text style={styles.label}>
          Currency
        </Text>

        <TextInput
          style={styles.input}
          value={currency}
          onChangeText={setCurrency}
        />
      </View>

      {/* Products */}

      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          Products
        </Text>

        <TouchableOpacity style={styles.addProductButton}>

          <Ionicons
            name="add-circle-outline"
            size={22}
            color="#FFFFFF"
          />

          <Text style={styles.addProductText}>
            Add Product
          </Text>

        </TouchableOpacity>

        <Text style={styles.emptyText}>
          No products added yet.
        </Text>

      </View>

      {/* Totals */}

      <View style={styles.card}>

        <Text style={styles.sectionTitle}>
          Totals
        </Text>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Subtotal</Text>
          <Text style={styles.totalValue}>R0.00</Text>
        </View>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>VAT</Text>
          <Text style={styles.totalValue}>R0.00</Text>
        </View>

        <View style={styles.totalRow}>
          <Text style={styles.grandLabel}>Grand Total</Text>
          <Text style={styles.grandValue}>R0.00</Text>
        </View>

      </View>

      {/* Buttons */}

      <View style={styles.buttonRow}>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelText}>
            Back
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.saveButton}>
          <Text style={styles.saveText}>
            Save Quotation
          </Text>
        </TouchableOpacity>

      </View>

    </ScrollView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111111",
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  backRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  backText: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "700",
    marginLeft: 12,
  },

  subtitle: {
    color: "#9E9E9E",
    marginTop: 10,
    marginBottom: 24,
    fontSize: 15,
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
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
  },

  label: {
    color: "#CCCCCC",
    marginBottom: 8,
    marginTop: 14,
    fontSize: 15,
  },

  input: {
    backgroundColor: "#2B2B2B",
    borderRadius: 12,
    color: "#FFFFFF",
    paddingHorizontal: 16,
    height: 52,
    fontSize: 16,
  },

  addProductButton: {
    backgroundColor: "#D32F2F",
    borderRadius: 12,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },

  addProductText: {
    color: "#FFFFFF",
    fontWeight: "700",
    marginLeft: 8,
    fontSize: 16,
  },

  emptyText: {
    color: "#888888",
    textAlign: "center",
    marginTop: 20,
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 8,
  },

  totalLabel: {
    color: "#BBBBBB",
    fontSize: 16,
  },

  totalValue: {
    color: "#FFFFFF",
    fontSize: 16,
  },

  grandLabel: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },

  grandValue: {
    color: "#22C55E",
    fontSize: 20,
    fontWeight: "700",
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },

  cancelButton: {
    flex: 1,
    marginRight: 10,
    backgroundColor: "#333333",
    height: 54,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },

  saveButton: {
    flex: 1,
    marginLeft: 10,
    backgroundColor: "#D32F2F",
    height: 54,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },

  cancelText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
  },

  saveText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
  },

  

});