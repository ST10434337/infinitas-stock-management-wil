import React, { useState } from "react";
import {
    View,
    Text,
    FlatList,
    TextInput,
    TouchableOpacity,
    RefreshControl,
    StyleSheet,
    Modal,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";
import { useListQuotes } from "@dataconnect/generated/react";
import { canOpen, useRole } from "../src/access";

// Status filter options, All Status then the four quote statuses Data Connect has
const ALL_STATUS = "All Status";
const STATUS_FILTERS = [ALL_STATUS, "Draft", "Sent", "Accepted", "Rejected"];

export default function QuotationsScreen({ navigation }) {
    // Managers can look at quotations, but only admins and sales reps create them
    const canCreate = canOpen("Create Quotation", useRole());

    const [refreshing, setRefreshing] = useState(false);
    // Search text and status are kept separately, so changing one keeps the other
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState(ALL_STATUS);
    const [statusPickerOpen, setStatusPickerOpen] = useState(false);

    const { data, isPending, error, refetch } = useListQuotes();

    const rawQuotes = data?.quotes ?? [];

    const quotations = rawQuotes.map((q) => ({
        id: q.id,
        quoteNumber: q.quoteNumber || `QT-${q.id.substring(0, 8).toUpperCase()}`,
        status: q.status.charAt(0) + q.status.slice(1).toLowerCase(),
        hospital: q.hospital?.name ?? "Unknown Hospital",
        issued: new Date(q.createdAt).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }),
        validUntil: new Date(q.updatedAt).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }),
        salesRep: q.createdBy
            ? `${q.createdBy.firstName} ${q.createdBy.lastName}`
            : "N/A",
        amount: `R${q.total?.toLocaleString() ?? 0}`,
    })) ?? [];

    const activeQuotesCount = rawQuotes.filter((q) => q.status !== "REJECTED").length;
    const totalQuoteValue = rawQuotes.reduce((sum, q) => sum + (q.total ?? 0), 0);
    const acceptedQuotesCount = rawQuotes.filter((q) => q.status === "ACCEPTED").length;

    const onRefresh = async () => {
        setRefreshing(true);
        if (refetch) await refetch();
        setRefreshing(false);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "Accepted":
                return "#22C55E";
            case "Sent":
                return "#3B82F6";
            case "Draft":
                return "#F59E0B";
            case "Rejected":
                return "#EF4444";
            default:
                return "#6B7280";
        }
    };

    // Search and status must both match, keeping the order Data Connect returned
    const searchText = search.trim().toLowerCase();
    const filteredQuotations = quotations.filter((q) => {
        const matchesSearch =
            q.quoteNumber.toLowerCase().includes(searchText) ||
            q.hospital.toLowerCase().includes(searchText);
        const matchesStatus = statusFilter === ALL_STATUS || q.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const renderQuotation = ({ item }) => (
        <View style={styles.quoteCard}>
            <View style={styles.cardHeader}>
                <Text style={styles.quoteNumber}>{item.quoteNumber}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                    <Text style={styles.statusText}>{item.status}</Text>
                </View>
            </View>

            <Text style={styles.hospital}>{item.hospital}</Text>

            <View style={styles.infoRow}>
                <Ionicons name="calendar-outline" size={18} color="#AAAAAA" />
                <Text style={styles.infoText}>Issued: {item.issued}</Text>
            </View>

            <View style={styles.infoRow}>
                <Ionicons name="time-outline" size={18} color="#AAAAAA" />
                <Text style={styles.infoText}>Valid Until: {item.validUntil}</Text>
            </View>

            <View style={styles.infoRow}>
                <Ionicons name="person-outline" size={18} color="#AAAAAA" />
                <Text style={styles.infoText}>{item.salesRep}</Text>
            </View>

            <View style={styles.infoRow}>
                <Ionicons name="cash-outline" size={18} color="#22C55E" />
                <Text style={styles.totalText}>{item.amount}</Text>
            </View>

            <View style={styles.divider} />

            <TouchableOpacity
                style={styles.viewButton}
                // Only the id, so Quotation Details reads the quote itself rather than this card's reshaped copy
                onPress={() => navigation.navigate("View Quotation", { quoteId: item.id })}
            >
                <Ionicons name="document-text-outline" size={20} color="#FFFFFF" />
                <Text style={styles.viewButtonText}>View Quote</Text>
                <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={{ flex: 1 }}>
            <FlatList
                style={styles.container}
                data={filteredQuotations}
                keyExtractor={(item) => item.id}
                renderItem={renderQuotation}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#D32F2F" />
                }
                ListHeaderComponent={
                    <>
                        <View style={styles.header}>
                            <Text style={styles.title}>Quotations</Text>
                            <Text style={styles.subtitle}>Manage customer quotations</Text>

                            {canCreate && (
                              <TouchableOpacity
                                  style={styles.addQuotationButton}
                                  onPress={() => navigation.navigate("Create Quotation")}
                              >
                                  <Ionicons name="add-circle-outline" size={22} color="#FFFFFF" />
                                  <Text style={styles.addQuotationText}>Add New Quote</Text>
                              </TouchableOpacity>
                            )}
                        </View>

                        {/* Dashboard Cards */}
                        <View style={styles.statCard}>
                            <Ionicons name="document-text-outline" size={28} color="#3B82F6" />
                            <Text style={styles.statTitle}>Active Quotations</Text>
                            <Text style={styles.statValue}>{activeQuotesCount}</Text>
                            <Text style={styles.statSubtitle}>Draft • Sent • Accepted</Text>
                        </View>

                        <View style={styles.statCard}>
                            <Ionicons name="cash-outline" size={28} color="#22C55E" />
                            <Text style={styles.statTitle}>Quotation Value</Text>
                            <Text style={styles.statValueGreen}>R{totalQuoteValue.toLocaleString()}</Text>
                            <Text style={styles.statSubtitle}>Total Active Quotations</Text>
                        </View>

                        <View style={styles.statCard}>
                            <Ionicons name="checkmark-done-outline" size={28} color="#A855F7" />
                            <Text style={styles.statTitle}>Accepted</Text>
                            <Text style={styles.statValue}>{acceptedQuotesCount}</Text>
                            <Text style={styles.statSubtitle}>Awaiting Order Creation</Text>
                        </View>

                        {/* Search */}
                        <View style={styles.searchRow}>
                            <Ionicons name="search" size={22} color="#888888" />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search by quote number or hospital..."
                                placeholderTextColor="#777777"
                                value={search}
                                onChangeText={setSearch}
                            />
                            <Ionicons name="options-outline" size={22} color="#FFFFFF" />
                        </View>

                        {/* Filter */}
                        <TouchableOpacity
                            style={styles.filterRow}
                            accessibilityRole="button"
                            accessibilityLabel="Filter by status"
                            onPress={() => setStatusPickerOpen(true)}
                        >
                            <Text style={styles.filterText}>{statusFilter}</Text>
                            <Ionicons name="chevron-down" size={20} color="#FFFFFF" />
                        </TouchableOpacity>
                    </>
                }
                // Only when there are quotes but none match, as the empty, loading and error states are a later review
                ListEmptyComponent={
                    rawQuotes.length > 0 ? (
                        <Text style={styles.subtitle}>No quotations match your search criteria.</Text>
                    ) : null
                }
                contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
            />

            {/* Status pop-up, the same pattern as the Orders filter */}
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

            <BottomNavigation navigation={navigation} currentScreen="Quotations" />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#111111" },
    header: { marginTop: 35, marginBottom: 30 },
    title: { color: "#FFFFFF", fontSize: 32, fontWeight: "700" },
    subtitle: { color: "#9E9E9E", fontSize: 16, marginTop: 6, marginBottom: 22 },
    addQuotationButton: {
        backgroundColor: "#18C7FF",
        height: 58,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "row",
        elevation: 5,
    },
    addQuotationText: { color: "#FFFFFF", fontSize: 18, fontWeight: "700", marginLeft: 10 },
    statCard: {
        backgroundColor: "#1E1E1E",
        borderRadius: 18,
        padding: 20,
        marginBottom: 18,
        borderWidth: 1,
        borderColor: "#2F2F2F",
    },
    statTitle: { color: "#AAAAAA", fontSize: 15, marginTop: 14 },
    statValue: { color: "#FFFFFF", fontSize: 34, fontWeight: "700", marginTop: 8 },
    statValueGreen: { color: "#22C55E", fontSize: 34, fontWeight: "700", marginTop: 8 },
    statSubtitle: { color: "#888888", fontSize: 13, marginTop: 8 },
    searchRow: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#1E1E1E",
        borderRadius: 16,
        height: 58,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: "#2F2F2F",
        marginBottom: 16,
    },
    searchInput: { flex: 1, color: "#FFFFFF", fontSize: 16, marginLeft: 12 },
    filterRow: {
        backgroundColor: "#1E1E1E",
        borderRadius: 16,
        paddingHorizontal: 18,
        paddingVertical: 18,
        borderWidth: 1,
        borderColor: "#2F2F2F",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 24,
    },
    filterText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
    // Status pop-up, styled like the Orders and Inventory filter pop-ups
    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 20 },
    modalContent: { backgroundColor: "#1E1E1E", borderRadius: 16, padding: 20, maxHeight: "70%" },
    dropdownOption: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#333333" },
    quoteCard: {
        backgroundColor: "#1E1E1E",
        borderRadius: 18,
        padding: 18,
        marginBottom: 18,
        borderWidth: 1,
        borderColor: "#2F2F2F",
        elevation: 3,
    },
    cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
    quoteNumber: { color: "#FFFFFF", fontSize: 18, fontWeight: "700", flex: 1 },
    hospital: { color: "#DDDDDD", fontSize: 16, marginBottom: 16, lineHeight: 22 },
    statusBadge: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 6 },
    statusText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
    infoRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
    infoText: { color: "#BBBBBB", fontSize: 15, marginLeft: 10 },
    totalText: { color: "#22C55E", fontSize: 18, fontWeight: "700", marginLeft: 10 },
    divider: { height: 1, backgroundColor: "#333333", marginVertical: 18 },
    viewButton: {
        marginTop: 8,
        height: 54,
        borderRadius: 14,
        backgroundColor: "#2A2A2A",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
    },
    viewButtonText: { flex: 1, color: "#FFFFFF", fontSize: 17, fontWeight: "600", marginLeft: 14 },
});
