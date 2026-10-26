import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { QueryFetchPolicy } from "firebase/data-connect";
import { useListQuotes, useUpdateQuote } from "@dataconnect/generated/react";
import { ACTIONS, can, useRole } from "../src/access";
import { listQuotes } from "@dataconnect/generated";

// Every status a quote can have, with no rule about which can follow which, as on Web
const STATUS_OPTIONS = ["DRAFT", "SENT", "ACCEPTED", "REJECTED"];

const statusLabel = (status) =>
  status.charAt(0) + status.slice(1).toLowerCase();

// Rand with two decimals, the same on every device
const formatRand = (value) => `R ${(Number(value) || 0).toFixed(2)}`;

// e.g. 01 Oct 2026, the same format as the Quotations list
const formatDay = (value) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export default function ViewQuotationScreen({ navigation, route }) {
  // Managers can look at a quotation, but only admins and sales reps edit it
  const canManage = can(ACTIONS.manageQuotations, useRole());

  // Only the id is passed, so the quote is read from the quotations list, which is reloaded after a save
  const { data, refetch } = useListQuotes();
  const quotation = (data?.quotes ?? []).find(
    (q) => q.id === route.params?.quoteId
  );

  const { mutateAsync: updateQuote } = useUpdateQuote();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editStatus, setEditStatus] = useState("");
  const [statusPickerOpen, setStatusPickerOpen] = useState(false);

  // Each edit starts from the saved status, so anything left unsaved by Cancel is gone
  const startEditing = () => {
    setEditStatus(quotation.status);
    setIsEditing(true);
  };

  // Data Connect hands back its first copy of the list on every refetch, so load a fresh one from the server first
  const reloadQuotes = async () => {
    try {
      await listQuotes({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      await refetch();
    } catch (err) {
      // A failed reload keeps the current details, and must never look like the save itself failed
      console.error("Failed to reload quotations:", err);
    }
  };

  const saveStatus = async () => {
    setIsSaving(true);
    try {
      const result = await updateQuote({ id: quotation.id, status: editStatus });
      // A quote deleted in the meantime updates nothing rather than failing, so treat that as a failed save
      if (!result.quote_update) throw new Error(`Quote ${quotation.id} no longer exists`);
    } catch (err) {
      // Log the real error, but only tell the user what happened, never the database's text
      console.error("Failed to update quote:", err);
      Alert.alert("Error", "Could not update the quote. Please try again.");
      setIsSaving(false);
      return;
    }

    await reloadQuotes();
    setIsSaving(false);
    setIsEditing(false);
    Alert.alert("Success", "Quotation has been updated.");
  };

  if (!quotation) {
    return (
      <SafeAreaView style={styles.emptyContainer}>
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
      </SafeAreaView>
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

  const lines = quotation.items ?? [];

  return (
    <SafeAreaView style={styles.container}>
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.content}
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
            {statusLabel(quotation.status)}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Client Information
        </Text>

        <DetailRow
          label="Hospital"
          value={quotation.hospital?.name || "—"}
        />

        <DetailRow
          label="Created By"
          value={
            quotation.createdBy
              ? `${quotation.createdBy.firstName} ${quotation.createdBy.lastName}`
              : "—"
          }
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Quotation Information
        </Text>

        {/* Quotes have no number of their own, so the list's QT- and the first 8 characters of the id are shown */}
        <DetailRow
          label="Quote Number"
          value={`QT-${quotation.id.substring(0, 8).toUpperCase()}`}
        />

        <DetailRow
          label="Created"
          value={formatDay(quotation.createdAt)}
        />

        <DetailRow
          label="Subtotal"
          value={formatRand(quotation.subtotal)}
        />

        <DetailRow
          label="Tax"
          value={formatRand(quotation.tax)}
        />

        <DetailRow
          label="Total"
          value={formatRand(quotation.total)}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Line Items
        </Text>

        {lines.length === 0 ? (
          <Text style={styles.label}>
            No line items on this quotation.
          </Text>
        ) : (
          lines.map((line) => (
            <View key={line.product.id} style={styles.lineItem}>
              <Text style={styles.lineProduct}>
                {line.product.sku
                  ? `${line.product.name} (${line.product.sku})`
                  : line.product.name}
              </Text>

              <Text style={styles.label}>
                {`${line.quantity} × ${formatRand(line.unitPrice)}`}
              </Text>

              <Text style={styles.label}>
                {`Line Subtotal: ${formatRand(line.quantity * line.unitPrice)}`}
              </Text>
            </View>
          ))
        )}
      </View>

      {isEditing ? (
        <>
          {/* Right above Save Changes, where the user is after pressing Edit, as the badge is off screen at the top */}
          <Text style={styles.label}>
            Status
          </Text>

          <TouchableOpacity
            style={styles.statusSelect}
            onPress={() => setStatusPickerOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Status"
          >
            <Text style={styles.lineProduct}>
              {statusLabel(editStatus)}
            </Text>

            <Ionicons
              name="chevron-down"
              size={20}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.editButton, isSaving && { opacity: 0.6 }]}
            onPress={saveStatus}
            disabled={isSaving}
          >
            <Ionicons
              name="save-outline"
              size={22}
              color="#FFFFFF"
            />

            <Text style={styles.buttonText}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setIsEditing(false)}
            disabled={isSaving}
          >
            <Ionicons
              name="close-outline"
              size={22}
              color="#FFFFFF"
            />

            <Text style={styles.buttonText}>
              Cancel
            </Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          {canManage && (
            <TouchableOpacity
              style={styles.editButton}
              onPress={startEditing}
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
          )}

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
        </>
      )}

      {/* Status pop-up, the same pattern Order Details uses */}
      <Modal
        visible={statusPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setStatusPickerOpen(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={styles.modalOverlay}
          onPress={() => setStatusPickerOpen(false)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
            <Text style={styles.sectionTitle}>
              Select Status
            </Text>

            {STATUS_OPTIONS.map((status) => (
              <TouchableOpacity
                key={status}
                style={styles.dropdownOption}
                onPress={() => {
                  setEditStatus(status);
                  setStatusPickerOpen(false);
                }}
                accessibilityRole="button"
              >
                <Text style={styles.lineProduct}>
                  {statusLabel(status)}
                </Text>
              </TouchableOpacity>
            ))}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
    </SafeAreaView>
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

  lineItem: {
    borderBottomWidth: 1,
    borderBottomColor: "#2F2F2F",
    paddingBottom: 10,
    marginBottom: 10,
  },

  lineProduct: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 4,
  },

  // The Status field in edit mode, a dark box with the chosen status and a chevron like Create Order's selectors
  statusSelect: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#2A2A2A",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
    marginTop: 8,
  },

  // Status pop-up, styled like Order Details'
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    padding: 20,
  },

  modalContent: {
    backgroundColor: "#1E1E1E",
    borderRadius: 16,
    padding: 20,
    maxHeight: "70%",
  },

  dropdownOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#333333",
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
