import React, { useState, useEffect } from "react";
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
import { QueryFetchPolicy } from "firebase/data-connect";
import BottomNavigation from "../components/BottomNavigation";
import { useListOrders } from "@dataconnect/generated/react";
import { canOpen, useRole } from "../src/access";
import { listOrders } from "@dataconnect/generated";

// Status filter options, All Status then the five order statuses Data Connect has
const ALL_STATUS = "All Status";
const STATUS_FILTERS = [ALL_STATUS, "Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];

// Rand with two decimals, the same on every device
const formatRand = (value) => `R ${(Number(value) || 0).toFixed(2)}`;

// e.g. "2 line items · 12 units", only for showing, so the order's lines are left as they are
function describeLines(lines = []) {
    const units = lines.reduce((sum, line) => sum + (line.quantity || 0), 0);
    return `${lines.length} ${lines.length === 1 ? "line item" : "line items"} · ${units} ${units === 1 ? "unit" : "units"}`;
}

export default function OrdersScreen({ navigation }) {
    // Managers can look at orders, but only admins and sales reps create them
    const canCreate = canOpen("CreateOrders", useRole());

    const [refreshing, setRefreshing] = useState(false);
    // Search text and status are kept separately, so changing one keeps the other
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState(ALL_STATUS);
    const [statusPickerOpen, setStatusPickerOpen] = useState(false);

    const { data, isPending, error, refetch } = useListOrders();

    const rawOrders = data?.orders ?? [];

    const orders = rawOrders.map((o) => ({
        id: o.id,
        // The real order number, the same one Web, Home and Invoices show
        orderNumber: o.orderNumber,
        hospital: o.hospital?.name ?? "Unknown Hospital",
        date: new Date(o.createdAt).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }),
        status: o.status.charAt(0) + o.status.slice(1).toLowerCase(),
        items: describeLines(o.items),
        total: formatRand(o.total),
        // The linked rep's current name, then the name saved on older orders, but never whoever created the order
        salesRep: o.salesRepUser
            ? `${o.salesRepUser.firstName} ${o.salesRepUser.lastName}`
            : o.salesRep || "—",
    })) ?? [];

    const activeOrdersCount = rawOrders.filter(o => o.status !== "DELIVERED" && o.status !== "CANCELLED").length;
    // Only delivered orders count as revenue
    const totalRevenue = rawOrders
        .filter((o) => o.status === "DELIVERED")
        .reduce((sum, o) => sum + (o.total ?? 0), 0);
    const totalOrdersCount = rawOrders.length;

    // Data Connect hands back its first copy of the list on every refetch, so load a fresh one from the server first
    const reloadOrders = async () => {
        try {
            await listOrders({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
            await refetch();
        } catch (err) {
            // A failed reload keeps the current list
            console.error("Failed to reload orders:", err);
        }
    };

    // Reloads each time the screen comes into view, e.g. back from New Order, which leaves this screen open underneath
    useEffect(() => navigation.addListener("focus", reloadOrders), [navigation, refetch]);

    const onRefresh = async () => {
        setRefreshing(true);
        await reloadOrders();
        setRefreshing(false);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "Delivered":
                return "#16A34A";
            case "Shipped":
                return "#2563EB";
            case "Confirmed":
                return "#F59E0B";
            case "Cancelled":
                return "#D32F2F";
            case "Pending":
                return "#6B7280";
            default:
                return "#6B7280";
        }
    };

    // Search and status must both match, keeping the order Data Connect returned
    const searchText = search.trim().toLowerCase();
    const filteredOrders = orders.filter((order) => {
        const matchesSearch =
            order.orderNumber.toLowerCase().includes(searchText) ||
            order.hospital.toLowerCase().includes(searchText);
        const matchesStatus = statusFilter === ALL_STATUS || order.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const renderOrder = ({ item }) => (
        <View style={styles.orderCard}>
            <View style={styles.cardHeader}>
                <Text style={styles.orderNumber}>{item.orderNumber}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                    <Text style={styles.statusText}>{item.status}</Text>
                </View>
            </View>

            <Text style={styles.hospital}>{item.hospital}</Text>

            <View style={styles.infoRow}>
                <Ionicons name="calendar-outline" size={18} color="#AAAAAA" />
                <Text style={styles.infoText}>{item.date}</Text>
            </View>

            <View style={styles.infoRow}>
                <Ionicons name="cube-outline" size={18} color="#AAAAAA" />
                <Text style={styles.infoText}>{item.items}</Text>
            </View>

            <View style={styles.infoRow}>
                <Ionicons name="person-outline" size={18} color="#AAAAAA" />
                <Text style={styles.infoText}>{item.salesRep}</Text>
            </View>

            <View style={styles.infoRow}>
                <Ionicons name="cash-outline" size={18} color="#22C55E" />
                <Text style={styles.totalText}>{item.total}</Text>
            </View>

            <View style={styles.divider} />

            <TouchableOpacity
                style={styles.viewButton}
                // Only the id, so Order Details reads the order itself rather than this card's reshaped copy
                onPress={() => navigation.navigate("Order Details", { orderId: item.id })}
            >
                <Text style={styles.viewButtonText}>View Details</Text>
                <Ionicons name="arrow-forward" size={18} color="#4DA3FF" />
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={{ flex: 1 }}>
            <FlatList
                style={styles.container}
                data={filteredOrders}
                keyExtractor={(item) => item.id}
                renderItem={renderOrder}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#D32F2F" />
                }
                ListHeaderComponent={
                    <>
                        <View style={styles.header}>
                            <View style={styles.headerText}>
                                <Text style={styles.title}>Orders Management</Text>
                                <Text style={styles.subtitle}>Manage hospital orders and fulfilment</Text>
                            </View>

                            {canCreate && (
                              <TouchableOpacity
                                  style={styles.addOrderButton}
                                  onPress={() => navigation.navigate("CreateOrders")}
                              >
                                  <Ionicons name="add-circle-outline" size={22} color="#FFFFFF" />
                                  <Text style={styles.addOrderText}>Add New Order</Text>
                              </TouchableOpacity>
                            )}
                        </View>

                        {/* Dashboard Cards */}
                        <View style={styles.statCard}>
                            <Ionicons name="clipboard-outline" size={28} color="#3B82F6" />
                            <Text style={styles.statTitle}>Active Orders</Text>
                            <Text style={styles.statValue}>{activeOrdersCount}</Text>
                            <Text style={styles.statSubtitle}>Pending • Confirmed • Shipped</Text>
                        </View>

                        <View style={styles.statCard}>
                            <Ionicons name="cash-outline" size={28} color="#22C55E" />
                            <Text style={styles.statTitle}>Revenue</Text>
                            <Text style={styles.statValueGreen}>{formatRand(totalRevenue)}</Text>
                            <Text style={styles.statSubtitle}>Delivered Orders</Text>
                        </View>

                        <View style={styles.statCard}>
                            <Ionicons name="cube-outline" size={28} color="#A855F7" />
                            <Text style={styles.statTitle}>Total Orders</Text>
                            <Text style={styles.statValue}>{totalOrdersCount}</Text>
                            <Text style={styles.statSubtitle}>All orders</Text>
                        </View>

                        {/* Search */}
                        <View style={styles.searchRow}>
                            <Ionicons name="search" size={22} color="#888888" />
                            <TextInput
                                placeholder="Search by order number or hospital..."
                                placeholderTextColor="#777777"
                                style={styles.searchInput}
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
                // Only when there are orders but none match, as the empty, loading and error states are a later review
                ListEmptyComponent={
                    rawOrders.length > 0 ? (
                        <Text style={styles.subtitle}>No orders match your search criteria.</Text>
                    ) : null
                }
                contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
            />

            {/* Status pop-up, the same pattern as the Inventory filters */}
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

            <BottomNavigation navigation={navigation} currentScreen="Orders" />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#111111" },
    header: { marginTop: 25, marginBottom: 32 },
    headerText: { flex: 1, marginRight: 16 },
    title: { color: "#FFFFFF", fontSize: 30, fontWeight: "700" },
    subtitle: { color: "#9E9E9E", fontSize: 15, marginTop: 6 },
    addOrderButton: {
        marginTop: 20,
        backgroundColor: "#1565C0",
        height: 56,
        borderRadius: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    addOrderText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700", marginLeft: 8 },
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
    // Status pop-up, styled like the Inventory filter pop-ups
    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 20 },
    modalContent: { backgroundColor: "#1E1E1E", borderRadius: 16, padding: 20, maxHeight: "70%" },
    dropdownOption: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#333333" },
    orderCard: {
        backgroundColor: "#1E1E1E",
        borderRadius: 18,
        padding: 18,
        marginBottom: 18,
        borderWidth: 1,
        borderColor: "#2F2F2F",
        elevation: 4,
    },
    cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
    orderNumber: { color: "#FFFFFF", fontSize: 18, fontWeight: "700", flex: 1, marginRight: 10 },
    hospital: { color: "#DDDDDD", fontSize: 16, marginBottom: 16, lineHeight: 22 },
    statusBadge: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 6 },
    statusText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
    infoRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
    infoText: { color: "#BBBBBB", fontSize: 15, marginLeft: 10 },
    totalText: { color: "#22C55E", fontSize: 18, fontWeight: "700", marginLeft: 10 },
    divider: { height: 1, backgroundColor: "#333333", marginVertical: 18 },
    viewButton: { flexDirection: "row", justifyContent: "center", alignItems: "center" },
    viewButtonText: { color: "#4DA3FF", fontSize: 16, fontWeight: "600", marginRight: 8 },
});