import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useUpdateInvoice } from "@dataconnect/generated/react";
import { ACTIONS, can, useRole } from "../src/access";

export default function ViewInvoiceDetailsScreen({
  route,
  navigation,
}) {
  // Managers can look at an invoice, but only admins and sales reps edit it
  const canManage = can(ACTIONS.manageInvoices, useRole());

  const { invoice } = route.params;

  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState(invoice.status || "PENDING");
  const [dueDate, setDueDate] = useState(invoice.dueDate || "");

  const { mutateAsync: updateInvoice, isPending: isUpdating } = useUpdateInvoice();

  const handleSaveUpdate = async () => {
    try {
      await updateInvoice({
        id: invoice.id,
        status: status.toUpperCase(),
        dueDate: dueDate || undefined,
      });

      Alert.alert("Success", "Invoice updated successfully!");
      setIsEditing(false);
      invoice.status = status.toUpperCase();
      invoice.dueDate = dueDate;
    } catch (error) {
      console.error("UPDATE INVOICE ERROR:", err);
      Alert.alert("Error", err?.message || "Failed to update invoice.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
    <ScrollView
      style={styles.scrollView}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Invoice Details</Text>
        <View style={{ width: 26 }} />
      </View>

      {/* Invoice Information */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Invoice Information</Text>

        <DetailRow label="Invoice Number" value={invoice.invoiceNumber} />

        <DetailRow label="Client" value={invoice.hospital?.name || "N/A"} />

        <DetailRow
          label="Order Reference"
          value={invoice.order?.orderNumber || "None"}
        />

        <DetailRow
          label="Invoice Date"
          value={
            invoice.createdAt
              ? new Date(invoice.createdAt).toLocaleDateString()
              : "N/A"
          }
        />

        {!isEditing ? (
          <>
            <DetailRow
              label="Due Date"
              value={
                invoice.dueDate
                  ? new Date(invoice.dueDate).toLocaleDateString()
                  : "N/A"
              }
            />

            <DetailRow label="Status" value={invoice.status} />
          </>
        ) : (
          <View style={{ marginTop: 10 }}>
            <Text style={styles.editLabel}>Status</Text>
            <View style={styles.statusPicker}>
              {["DRAFT", "PENDING", "PAID", "OVERDUE", "CANCELLED"].map((st) => (
                <TouchableOpacity
                  key={st}
                  style={[
                    styles.statusOption,
                    status.toUpperCase() === st && styles.statusOptionSelected,
                  ]}
                  onPress={() => setStatus(st)}
                >
                  <Text
                    style={[
                      styles.statusOptionText,
                      status.toUpperCase() === st && styles.statusOptionTextSelected,
                    ]}
                  >
                    {st}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.editLabel}>Due Date (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              value={dueDate}
              onChangeText={setDueDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#777"
            />
          </View>
        )}

        <DetailRow
          label="Invoice Amount"
          value={`R ${invoice.total?.toLocaleString() || "0.00"}`}
          highlight
        />
      </View>

      {/* Action Buttons */}
      {!isEditing ? (
        canManage && (
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => setIsEditing(true)}
          >
            <Ionicons name="create-outline" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Edit Status / Due Date</Text>
          </TouchableOpacity>
        )
      ) : (
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => setIsEditing(false)}
            disabled={isUpdating}
          >
            <Text style={styles.buttonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.saveButton, isUpdating && { opacity: 0.6 }]}
            onPress={handleSaveUpdate}
            disabled={isUpdating}
          >
            <Text style={styles.buttonText}>
              {isUpdating ? "Saving..." : "Save Changes"}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Back Button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back-outline" size={22} color="#FFFFFF" />
        <Text style={styles.backButtonText}>Back to Invoices</Text>
      </TouchableOpacity>
    </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({
  label,
  value,
  highlight = false,
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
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
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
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
  editLabel: {
    color: "#CCCCCC",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#333333",
    backgroundColor: "#181818",
    color: "#FFFFFF",
    paddingHorizontal: 14,
    fontSize: 15,
  },
  statusPicker: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  statusOption: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#2B2B2B",
    borderWidth: 1,
    borderColor: "#333",
  },
  statusOptionSelected: {
    backgroundColor: "#1565C0",
    borderColor: "#2563EB",
  },
  statusOptionText: {
    color: "#888",
    fontSize: 12,
    fontWeight: "600",
  },
  statusOptionTextSelected: {
    color: "#FFF",
  },
  editButton: {
    backgroundColor: "#1565C0",
    height: 52,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "#333333",
    height: 52,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  saveButton: {
    flex: 1,
    backgroundColor: "#22C55E",
    height: 52,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  backButton: {
    backgroundColor: "#444444",
    height: 56,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  backButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 10,
  },
});
