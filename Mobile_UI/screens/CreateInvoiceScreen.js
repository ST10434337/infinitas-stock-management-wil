import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    useUpsertInvoice,
    useCreateInvoice,
    useUpdateInvoice,
} from "@dataconnect/generated/react";
export default function CreateInvoiceScreen({ navigation }) {
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [clientName, setClientName] = useState("");
  const [quotationNumber, setQuotationNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [amount, setAmount] = useState("");
  const [vat, setVat] = useState("");
  const [status, setStatus] = useState("");
  const [notes, setNotes] = useState("");

    // Mutation Hooks (Destructured properly per your architecture guide)
    const { mutateAsync: UpsertInvoice, isPending: isUpsertInvoice } = useUpsertInvoice();
    const { mutateAsync: CreateInvoice, isPending: isCreateInvoice } = useCreateInvoice();
    const { mutateAsync: UpdateInvoice, isPending: isUpdateInvoice } = useUpdateInvoice();

    const isPending = isUpsertInvoice || isCreateInvoice || isUpdateInvoice;

  const saveInvoice = () => {
    if (
      invoiceNumber === "" ||
      clientName === "" ||
      amount === ""
    ) {
      Alert.alert(
        "Missing Information",
        "Please complete all required fields."
      );
      return;
    }

    Alert.alert(
      "Success",
      "Invoice has been created."
    );

    navigation.goBack();
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons
            name="arrow-back"
            size={26}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        <Text style={styles.title}>
          New Invoice
        </Text>

        <View style={{ width: 26 }} />
      </View>

      {/* Invoice Details */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Invoice Details
        </Text>

        <Text style={styles.label}>
          Invoice Number *
        </Text>

        <TextInput
          style={styles.input}
          value={invoiceNumber}
          onChangeText={setInvoiceNumber}
          placeholder="INV-1004"
          placeholderTextColor="#777"
        />

        <Text style={styles.label}>
          Client Name *
        </Text>

        <TextInput
          style={styles.input}
          value={clientName}
          onChangeText={setClientName}
          placeholder="Netcare Hospital"
          placeholderTextColor="#777"
        />

        <Text style={styles.label}>
          Quotation Number
        </Text>

        <TextInput
          style={styles.input}
          value={quotationNumber}
          onChangeText={setQuotationNumber}
          placeholder="QUO-2026-004"
          placeholderTextColor="#777"
        />
      </View>

      {/* Dates */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Dates
        </Text>

        <Text style={styles.label}>
          Invoice Date
        </Text>

        <TextInput
          style={styles.input}
          value={invoiceDate}
          onChangeText={setInvoiceDate}
          placeholder="30 Jul 2026"
          placeholderTextColor="#777"
        />

        <Text style={styles.label}>
          Due Date
        </Text>

        <TextInput
          style={styles.input}
          value={dueDate}
          onChangeText={setDueDate}
          placeholder="30 Aug 2026"
          placeholderTextColor="#777"
        />
      </View>

      {/* Financial */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Financial Information
        </Text>

        <Text style={styles.label}>
          Invoice Amount *
        </Text>

        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          placeholder="245000"
          placeholderTextColor="#777"
        />

        <Text style={styles.label}>
          VAT
        </Text>

        <TextInput
          style={styles.input}
          value={vat}
          onChangeText={setVat}
          keyboardType="decimal-pad"
          placeholder="36750"
          placeholderTextColor="#777"
        />

        <Text style={styles.label}>
          Status
        </Text>

        <TextInput
          style={styles.input}
          value={status}
          onChangeText={setStatus}
          placeholder="Pending"
          placeholderTextColor="#777"
        />
      </View>

      {/* Notes */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Additional Notes
        </Text>

        <TextInput
          style={[styles.input, { height: 120 }]}
          multiline
          textAlignVertical="top"
          value={notes}
          onChangeText={setNotes}
          placeholder="Enter invoice notes..."
          placeholderTextColor="#777"
        />
      </View>

      {/* Save Button */}

      <TouchableOpacity
        style={styles.saveButton}
        onPress={saveInvoice}
      >
        <Ionicons
          name="save-outline"
          size={22}
          color="#FFFFFF"
        />

        <Text style={styles.saveButtonText}>
          Save Invoice
        </Text>
      </TouchableOpacity>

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
    marginBottom: 20,
  },

  label: {
    color: "#CCCCCC",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 10,
  },

  input: {
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#333333",
    backgroundColor: "#181818",
    color: "#FFFFFF",
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 12,
  },

  saveButton: {
    backgroundColor: "#1565C0",
    height: 60,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    elevation: 5,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 10,
  },

  backButton: {
    backgroundColor: "#444444",
    height: 60,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 18,
    marginBottom: 40,
  },

  backButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    marginLeft: 10,
  },
});