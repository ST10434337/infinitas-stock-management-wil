import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { QueryFetchPolicy } from "firebase/data-connect";
import {
  useListOrders,
  useListSalesReps,
  useUpdateOrderDetails,
} from "@dataconnect/generated/react";
import { ACTIONS, can, useRole } from "../src/access";
import { listOrders } from "@dataconnect/generated";

// Cancelling here would leave the order's stock taken, so it isn't offered
const STATUS_OPTIONS = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"];

const statusLabel = (status) =>
  status.charAt(0) + status.slice(1).toLowerCase();

const repName = (rep) => `${rep.firstName} ${rep.lastName}`;

// Rand with two decimals, the same on every device
const formatRand = (value) => `R ${(Number(value) || 0).toFixed(2)}`;

// e.g. "2 line items · 12 units"
function describeLines(lines = []) {
  const units = lines.reduce((sum, line) => sum + (line.quantity || 0), 0);
  return `${lines.length} ${lines.length === 1 ? "line item" : "line items"} · ${units} ${units === 1 ? "unit" : "units"}`;
}

// e.g. 01 Oct 2026, the same format as the Orders list
const formatDay = (date) =>
  date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

// A delivery date is read as a local date, as new Date("2026-11-15") is UTC midnight, the day before in timezones behind UTC
function formatDeliveryDate(value) {
  if (!value) return "—";
  const [year, month, day] = value.split("-").map(Number);
  return formatDay(new Date(year, month - 1, day));
}

// A real calendar date written as YYYY-MM-DD, so 2027-02-30 is turned away
function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export default function ViewOrderDetailsScreen({
  navigation,
  route,
}) {
  // Managers can look at an order, but only admins and sales reps edit it
  const canManage = can(ACTIONS.manageOrders, useRole());

  // Only the id is passed, so the order is read from the orders list, which is reloaded after a save
  const { data, refetch } = useListOrders();
  const order = (data?.orders ?? []).find(
    (o) => o.id === route.params?.orderId
  );

  // Users with the Sales Rep role, of whom only active ones can be picked
  const { data: salesRepsData } = useListSalesReps();
  const allSalesReps = salesRepsData?.users ?? [];
  // The order's current rep stays offered once inactive, so saving without touching the rep keeps them
  const currentRep = allSalesReps.find(
    (rep) => rep.id === order?.salesRepUser?.id
  );
  const repOptions = [
    ...(currentRep && !currentRep.active ? [currentRep] : []),
    ...allSalesReps.filter((rep) => rep.active),
  ];

  const { mutateAsync: updateOrderDetails } = useUpdateOrderDetails();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editStatus, setEditStatus] = useState("");
  const [editRepId, setEditRepId] = useState("");
  const [editDeliveryDate, setEditDeliveryDate] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [statusPickerOpen, setStatusPickerOpen] = useState(false);
  const [repPickerOpen, setRepPickerOpen] = useState(false);

  // Each edit starts from the saved values, so anything left unsaved by Cancel is gone
  const startEditing = () => {
    setEditStatus(order.status);
    setEditRepId(order.salesRepUser?.id ?? "");
    setEditDeliveryDate(order.deliveryDate ?? "");
    setEditNotes(order.notes ?? "");
    setIsEditing(true);
  };

  // Data Connect hands back its first copy of the list on every refetch, so load a fresh one from the server first
  const reloadOrders = async () => {
    try {
      await listOrders({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      await refetch();
    } catch (err) {
      // A failed reload keeps the current details, and must never look like the save itself failed
      console.error("Failed to reload orders:", err);
    }
  };

  const saveChanges = async () => {
    const rep = allSalesReps.find((r) => r.id === editRepId);
    if (!rep) {
      Alert.alert("Missing Information", "Please select a sales representative.");
      return;
    }

    const deliveryDate = editDeliveryDate.trim();
    if (deliveryDate && !isRealDate(deliveryDate)) {
      Alert.alert("Invalid Information", "Delivery Date must be a real date written as YYYY-MM-DD.");
      return;
    }

    setIsSaving(true);
    try {
      const result = await updateOrderDetails({
        id: order.id,
        status: editStatus,
        // The rep is saved by user id, with their name kept beside it since some screens still only read the name
        salesRepUserId: rep.id,
        salesRep: repName(rep),
        // Blank fields are sent as null to clear them, since a missing value would keep the old one
        deliveryDate: deliveryDate || null,
        notes: editNotes.trim() || null,
      });
      // An order deleted in the meantime updates nothing rather than failing, so treat that as a failed save
      if (!result.order_update) throw new Error(`Order ${order.id} no longer exists`);
    } catch (err) {
      // Log the real error, but only tell the user what happened, never the database's text
      console.error("Failed to update order:", err);
      Alert.alert("Error", "Could not update the order. Please try again.");
      setIsSaving(false);
      return;
    }

    await reloadOrders();
    setIsSaving(false);
    setIsEditing(false);
    Alert.alert("Success", "Order has been updated.");
  };

  if (!order) {
    return (
      <SafeAreaView style={styles.emptyContainer}>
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
      </SafeAreaView>
    );
  }

  // The same colours as the Orders list
  const getStatusColor = (status) => {
    switch (status) {
      case "DELIVERED":
        return "#16A34A";

      case "SHIPPED":
        return "#2563EB";

      case "CONFIRMED":
        return "#F59E0B";

      case "PENDING":
        return "#6B7280";

      case "CANCELLED":
        return "#D32F2F";

      default:
        return "#6B7280";
    }
  };

  // The linked rep's current name, then the name saved on older orders, but never whoever created the order
  const savedRepName = order.salesRepUser
    ? repName(order.salesRepUser)
    : order.salesRep || "—";

  const selectedRep = allSalesReps.find((rep) => rep.id === editRepId);
  const shownStatus = isEditing ? editStatus : order.status;
  // A cancelled order's status stays locked, as moving it back would need its stock taken again
  const canChangeStatus = isEditing && order.status !== "CANCELLED";

  return (
    <SafeAreaView style={styles.container}>
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.content}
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
        <TouchableOpacity
          disabled={!canChangeStatus}
          onPress={() => setStatusPickerOpen(true)}
          accessibilityRole={canChangeStatus ? "button" : undefined}
          accessibilityLabel={canChangeStatus ? "Status" : undefined}
          style={[
            styles.statusBadge,
            {
              backgroundColor: getStatusColor(
                shownStatus
              ),
            },
          ]}
        >
          <Text style={styles.statusText}>
            {statusLabel(shownStatus)}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Customer */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Customer Information
        </Text>

        <DetailRow
          label="Hospital"
          value={order.hospital?.name}
        />

        <DetailRow
          label="Sales Representative"
          value={savedRepName}
        >
          {isEditing && (
            <TouchableOpacity
              style={styles.input}
              onPress={() => setRepPickerOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Sales Representative"
            >
              <Text style={styles.value}>
                {selectedRep ? repName(selectedRep) : "Select sales rep"}
              </Text>
            </TouchableOpacity>
          )}
        </DetailRow>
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
          value={formatDay(new Date(order.createdAt))}
        />

        <DetailRow
          label="Delivery Date"
          value={formatDeliveryDate(order.deliveryDate)}
        >
          {isEditing && (
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#777"
              value={editDeliveryDate}
              onChangeText={setEditDeliveryDate}
              accessibilityLabel="Delivery Date"
            />
          )}
        </DetailRow>

        <DetailRow
          label="Notes"
          value={order.notes || "—"}
        >
          {isEditing && (
            <TextInput
              style={styles.input}
              multiline
              value={editNotes}
              onChangeText={setEditNotes}
              accessibilityLabel="Notes"
            />
          )}
        </DetailRow>

        <DetailRow
          label="Items"
          value={describeLines(order.items)}
        />

        <DetailRow
          label="Subtotal"
          value={formatRand(order.subtotal)}
        />

        <DetailRow
          label="Tax"
          value={formatRand(order.tax)}
        />

        <DetailRow
          label="Total"
          value={formatRand(order.total)}
        />
      </View>

      {/* Buttons */}

      {isEditing ? (
        <>
          <TouchableOpacity
            style={[styles.editButton, isSaving && { opacity: 0.6 }]}
            onPress={saveChanges}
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
                Edit Order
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
              Back to Orders
            </Text>
          </TouchableOpacity>
        </>
      )}

      {/* Status pop-up */}
      <PickerModal
        visible={statusPickerOpen}
        title="Select Status"
        onClose={() => setStatusPickerOpen(false)}
        options={STATUS_OPTIONS.map((status) => ({
          key: status,
          label: statusLabel(status),
          onPress: () => setEditStatus(status),
        }))}
      />

      {/* Sales rep pop-up */}
      <PickerModal
        visible={repPickerOpen}
        title="Select Sales Representative"
        onClose={() => setRepPickerOpen(false)}
        options={repOptions.map((rep) => ({
          key: rep.id,
          label: rep.active ? repName(rep) : `${repName(rep)} (inactive)`,
          onPress: () => setEditRepId(rep.id),
        }))}
      />
    </ScrollView>
    </SafeAreaView>
  );
}

// Shows the value as text, or the field passed in its place while editing
function DetailRow({ label, value, children }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>
        {label}
      </Text>

      {children || (
        <Text style={styles.value}>
          {value}
        </Text>
      )}
    </View>
  );
}

// A pop-up list, the same pattern Create Order uses for its hospital and sales rep lists
function PickerModal({ visible, title, options, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        activeOpacity={1}
        style={styles.modalOverlay}
        onPress={onClose}
      >
        <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
          <Text style={styles.sectionTitle}>
            {title}
          </Text>

          {options.map((option) => (
            <TouchableOpacity
              key={option.key}
              style={styles.dropdownOption}
              onPress={() => {
                option.onPress();
                onClose();
              }}
              accessibilityRole="button"
            >
              <Text style={styles.value}>
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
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

  // Editable fields take the value's place in its row
  input: {
    width: "55%",
    backgroundColor: "#2A2A2A",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: "#FFFFFF",
    fontSize: 15,
  },

  // Pop-up lists, styled like Create Order's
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
