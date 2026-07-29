import React, { useState } from "react";
import {
    View,
    Text,
    FlatList,
    TextInput,
    TouchableOpacity,
    RefreshControl,
    StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";
import { useListOrders } from "../src/dataconnect-generated/react";

export default function OrdersScreen({ navigation }) {
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState("");

    const { data, isPending, error, refetch } = useListOrders();

    const rawOrders = data?.orders ?? [];

    const orders = rawOrders.map((o) => ({
        id: o.id,
        orderNumber: `ORD-${o.id.substring(0, 8).toUpperCase()}`,
        hospital: o.hospital?.name ?? "Unknown Hospital",
        date: new Date(o.createdAt).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }),
        status: o.status.charAt(0) + o.status.slice(1).toLowerCase(),
        items: 0,
        total: `R${o.total?.toLocaleString() ?? 0}`,
        salesRep: o.createdBy
            ? `${o.createdBy.firstName} ${o.createdBy.lastName}`
            : "N/A",
    })) ?? [];

    const activeOrdersCount = rawOrders.filter(o => o.status !== "DELIVERED" && o.status !== "CANCELLED").length;
    const totalRevenue = rawOrders.reduce((sum, o) => sum + (o.total ?? 0), 0);
    const totalOrdersCount = rawOrders.length;

    const onRefresh = async () => {
        setRefreshing(true);
        if (refetch) await refetch();
        setRefreshing(false);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "Delivered":
                return "#16A34A";
            case "Shipped":
                return "#2563EB";
            case "Processing":
                return "#F59E0B";
            case "Pending":
                return "#6B7280";
            default:
                return "#6B7280";
        }
    };

    const filteredOrders = orders.filter((order) => {
        return (
            order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
            order.hospital.toLowerCase().includes(search.toLowerCase())
        );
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
                <Text style={styles.infoText}>{item.items} Items</Text>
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
                onPress={() => navigation.navigate("Order Details", { order: item })}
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

                            <TouchableOpacity
                                style={styles.addOrderButton}
                                onPress={() => navigation.navigate("CreateOrders")}
                            >
                                <Ionicons name="add-circle-outline" size={22} color="#FFFFFF" />
                                <Text style={styles.addOrderText}>Add New Order</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Dashboard Cards */}
                        <View style={styles.statCard}>
                            <Ionicons name="clipboard-outline" size={28} color="#3B82F6" />
                            <Text style={styles.statTitle}>Active Orders</Text>
                            <Text style={styles.statValue}>{activeOrdersCount}</Text>
                            <Text style={styles.statSubtitle}>Pending • Processing • Shipped</Text>
                        </View>

                        <View style={styles.statCard}>
                            <Ionicons name="cash-outline" size={28} color="#22C55E" />
                            <Text style={styles.statTitle}>Revenue</Text>
                            <Text style={styles.statValueGreen}>R{totalRevenue.toLocaleString()}</Text>
                            <Text style={styles.statSubtitle}>Delivered Orders</Text>
                        </View>

                        <View style={styles.statCard}>
                            <Ionicons name="cube-outline" size={28} color="#A855F7" />
                            <Text style={styles.statTitle}>Total Orders</Text>
                            <Text style={styles.statValue}>{totalOrdersCount}</Text>
                            <Text style={styles.statSubtitle}>Current Period</Text>
                        </View>

                        {/* Search */}
                        <View style={styles.searchRow}>
                            <Ionicons name="search" size={22} color="#888888" />
                            <TextInput
                                placeholder="Search Orders..."
                                placeholderTextColor="#777777"
                                style={styles.searchInput}
                                value={search}
                                onChangeText={setSearch}
                            />
                            <Ionicons name="options-outline" size={22} color="#FFFFFF" />
                        </View>

                        {/* Filter */}
                        <TouchableOpacity style={styles.filterRow}>
                            <Text style={styles.filterText}>All Status</Text>
                            <Ionicons name="chevron-down" size={20} color="#FFFFFF" />
                        </TouchableOpacity>
                    </>
                }
                contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
            />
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