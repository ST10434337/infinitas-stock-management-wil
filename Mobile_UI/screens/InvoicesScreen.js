import React, { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";
import { useListInvoices } from "@dataconnect/generated/react";
import { canOpen, useRole } from "../src/access";

// Status filter options, All Status then the five invoice statuses Data Connect has
const ALL_STATUS = "All Status";
const STATUS_FILTERS = [ALL_STATUS, "Draft", "Pending", "Paid", "Overdue", "Cancelled"];

export default function InvoicesScreen({ navigation }) {
    // Managers can look at invoices, but only admins and sales reps create them
    const canCreate = canOpen("Create Invoice", useRole());

    // Search text and status are kept separately, so changing one keeps the other
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState(ALL_STATUS);
    const [statusPickerOpen, setStatusPickerOpen] = useState(false);
    const {
        data,
        isPending: loading,
        error,
    } = useListInvoices();

const invoices = data?.invoices ?? [];
    const getStatusColor = (status) => {
        switch (status?.toUpperCase()) {
            case "PAID":
                return "#4CAF50";
            case "PENDING":
                return "#FF9800";
            case "OVERDUE":
            case "CANCELLED":
                return "#D32F2F";
            default:
                return "#42A5F5";
        }
    };

    // Search and status must both match, keeping the order Data Connect returned
    const searchText = searchQuery.trim().toLowerCase();
    const filteredInvoices = invoices.filter((inv) => {
        const matchesSearch =
            inv.invoiceNumber?.toLowerCase().includes(searchText) ||
            inv.hospital?.name?.toLowerCase().includes(searchText);
        // Invoice statuses come as PAID, PENDING and so on, while the options read Paid, Pending
        const matchesStatus = statusFilter === ALL_STATUS || inv.status === statusFilter.toUpperCase();
        return matchesSearch && matchesStatus;
    });

    const totalPaid = invoices
        .filter((inv) => inv.status === "PAID")
        .reduce((sum, inv) => sum + (inv.total || 0), 0);

    const pendingCount = invoices.filter((inv) => inv.status === "PENDING").length;
    if (error) {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.emptyText}>
                    {error.message}
                </Text>
            </SafeAreaView>
        );
    }
    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 120 }}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.title}>Invoices</Text>
                        <Text style={styles.subtitle}>Manage customer invoices</Text>
                    </View>

                    {canCreate && (
                      <TouchableOpacity
                          style={styles.addInvoiceButton}
                          onPress={() => navigation.navigate("Create Invoice")}
                      >
                          <MaterialCommunityIcons name="plus-circle-outline" size={22} color="#FFFFFF" />
                          <Text style={styles.addInvoiceText}>Add New Invoice</Text>
                      </TouchableOpacity>
                    )}
                </View>

                {/* Dashboard Summary Cards, under Add New Invoice like the Orders and Quotations screens */}
                <View style={styles.summaryCard}>
                    <MaterialCommunityIcons name="receipt" size={40} color="#42A5F5" />
                    <Text style={styles.summaryNumber}>{invoices.length}</Text>
                    <Text style={styles.summaryText}>Total Invoices</Text>
                </View>

                <View style={styles.summaryCard}>
                    <MaterialCommunityIcons name="cash-check" size={40} color="#4CAF50" />
                    <Text style={styles.summaryNumber}>R {totalPaid.toLocaleString()}</Text>
                    <Text style={styles.summaryText}>Paid Invoices</Text>
                </View>

                <View style={styles.summaryCard}>
                    <MaterialCommunityIcons name="clock-outline" size={40} color="#FF9800" />
                    <Text style={styles.summaryNumber}>{pendingCount}</Text>
                    <Text style={styles.summaryText}>Outstanding</Text>
                </View>

                {/* Search */}
                <View style={styles.searchContainer}>
                    <MaterialCommunityIcons name="magnify" size={24} color="#888888" />
                    <TextInput
                        placeholder="Search invoice or client..."
                        placeholderTextColor="#777777"
                        style={styles.searchInput}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                {/* Status filter, under the search as both narrow the invoice cards */}
                <TouchableOpacity
                    style={styles.filterRow}
                    accessibilityRole="button"
                    accessibilityLabel="Filter by status"
                    onPress={() => setStatusPickerOpen(true)}
                >
                    <Text style={styles.filterText}>{statusFilter}</Text>
                    <MaterialCommunityIcons name="chevron-down" size={20} color="#FFFFFF" />
                </TouchableOpacity>

                {/* Invoice Cards */}
                {loading ? (
                    <ActivityIndicator size="large" color="#1565C0" style={{ marginTop: 20 }} />
                ) : filteredInvoices.length === 0 ? (
                    <Text style={styles.emptyText}>No invoices found.</Text>
                ) : (
                    filteredInvoices.map((invoice) => (
                        <View key={invoice.id} style={styles.card}>
                            <View style={styles.headerRow}>
                                <Text style={styles.invoiceNumber}>{invoice.invoiceNumber}</Text>
                                <View
                                    style={[
                                        styles.statusBadge,
                                        { backgroundColor: getStatusColor(invoice.status) },
                                    ]}
                                >
                                    <Text style={styles.statusText}>{invoice.status}</Text>
                                </View>
                            </View>

                            <Text style={styles.label}>Client</Text>
                            <Text style={styles.value}>{invoice.hospital?.name || "N/A"}</Text>

                            <Text style={styles.label}>Invoice Date</Text>
                            <Text style={styles.value}>
                                {invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString() : "N/A"}
                            </Text>

                            <Text style={styles.label}>Amount</Text>
                            <Text style={styles.amount}>
                                R {invoice.total ? invoice.total.toLocaleString() : "0.00"}
                            </Text>

                            <View style={styles.divider} />

                            <TouchableOpacity
                                style={styles.viewButton}
                                onPress={() =>
                                    navigation.navigate("View Invoice Details", { invoice })
                                }
                            >
                                <Text style={styles.viewButtonText}>View Details</Text>
                                <MaterialCommunityIcons name="arrow-right" size={20} color="#4DA3FF" />
                            </TouchableOpacity>
                        </View>
                    ))
                )}
            </ScrollView>

            {/* Status pop-up, the same pattern as the Orders and Quotations filters */}
            <Modal
                visible={statusPickerOpen}
                transparent
                animationType="fade"
                onRequestClose={() => setStatusPickerOpen(false)}
            >
                {/* Tapping outside the list closes it without changing the filter */}
                <TouchableOpacity
                    activeOpacity={1}
                    style={styles.modalOverlay}
                    onPress={() => setStatusPickerOpen(false)}
                >
                    {/* Catches taps on the list itself so they don't close it */}
                    <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
                        <Text style={styles.filterText}>Filter by status</Text>
                        {STATUS_FILTERS.map((status) => (
                            <TouchableOpacity
                                key={status}
                                style={styles.dropdownOption}
                                accessibilityRole="button"
                                // Picking a status applies it and closes the list
                                onPress={() => {
                                    setStatusFilter(status);
                                    setStatusPickerOpen(false);
                                }}
                            >
                                <Text style={styles.filterText}>{status}</Text>
                            </TouchableOpacity>
                        ))}
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>

            <BottomNavigation navigation={navigation} currentScreen="Invoices" />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#111111", paddingHorizontal: 20, paddingTop: 20 },
    header: { marginTop: 25, marginBottom: 30 },
    title: { color: "#FFFFFF", fontSize: 30, fontWeight: "700" },
    subtitle: { color: "#9E9E9E", fontSize: 15, marginTop: 6, marginBottom: 24 },
    addInvoiceButton: { backgroundColor: "#1565C0", height: 56, borderRadius: 14, justifyContent: "center", alignItems: "center", flexDirection: "row" },
    addInvoiceText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700", marginLeft: 10 },
    searchContainer: { flexDirection: "row", alignItems: "center", backgroundColor: "#1E1E1E", borderRadius: 16, height: 58, paddingHorizontal: 16, borderWidth: 1, borderColor: "#2F2F2F", marginBottom: 18 },
    searchInput: { flex: 1, color: "#FFFFFF", fontSize: 16, marginLeft: 12 },
    // Status filter and pop-up, styled like the Orders and Quotations ones with this screen's 18 spacing
    filterRow: { backgroundColor: "#1E1E1E", borderRadius: 16, paddingHorizontal: 18, paddingVertical: 18, borderWidth: 1, borderColor: "#2F2F2F", flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
    filterText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 20 },
    modalContent: { backgroundColor: "#1E1E1E", borderRadius: 16, padding: 20, maxHeight: "70%" },
    dropdownOption: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#333333" },
    summaryCard: { backgroundColor: "#1E1E1E", borderRadius: 18, padding: 20, marginBottom: 18, borderWidth: 1, borderColor: "#2F2F2F", alignItems: "center" },
    summaryNumber: { color: "#FFFFFF", fontSize: 34, fontWeight: "700", marginTop: 10 },
    summaryText: { color: "#AAAAAA", fontSize: 15, marginTop: 6 },
    card: { backgroundColor: "#1E1E1E", borderRadius: 18, padding: 20, marginBottom: 18, borderWidth: 1, borderColor: "#2F2F2F" },
    headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
    invoiceNumber: { color: "#FFFFFF", fontSize: 19, fontWeight: "700", flex: 1, marginRight: 10 },
    statusBadge: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 6 },
    statusText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
    label: { color: "#888888", fontSize: 13, marginTop: 10 },
    value: { color: "#FFFFFF", fontSize: 16, marginTop: 4, fontWeight: "600" },
    amount: { color: "#4CAF50", fontSize: 22, fontWeight: "700", marginTop: 6 },
    divider: { height: 1, backgroundColor: "#333333", marginVertical: 18 },
    viewButton: { flexDirection: "row", justifyContent: "center", alignItems: "center" },
    viewButtonText: { color: "#4DA3FF", fontSize: 16, fontWeight: "600", marginRight: 8 },
    emptyText: { color: "#888888", textAlign: "center", marginTop: 20, fontSize: 16 },
});