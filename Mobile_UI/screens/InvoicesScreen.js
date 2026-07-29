import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    ScrollView,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";

// Import your generated Data Connect SDK function
// e.g., import { listInvoices } from "../dataconnect-generated/js/default-connector";

export default function InvoicesScreen({ navigation }) {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            setLoading(true);
            // Replace with your generated SDK call:
            // const res = await listInvoices();
            // setInvoices(res.data.invoices);

            // Temporary fallback until SDK generated files are linked:
            setInvoices([]);
        } catch (error) {
            console.error("Error fetching invoices:", error);
        } finally {
            setLoading(false);
        }
    };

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

    const filteredInvoices = invoices.filter(
        (inv) =>
            inv.invoiceNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            inv.hospital?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const totalPaid = invoices
        .filter((inv) => inv.status === "PAID")
        .reduce((sum, inv) => sum + (inv.total || 0), 0);

    const pendingCount = invoices.filter((inv) => inv.status === "PENDING").length;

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

                    <TouchableOpacity
                        style={styles.addInvoiceButton}
                        onPress={() => navigation.navigate("Create Invoice")}
                    >
                        <MaterialCommunityIcons name="plus-circle-outline" size={22} color="#FFFFFF" />
                        <Text style={styles.addInvoiceText}>Add New Invoice</Text>
                    </TouchableOpacity>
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

                {/* Dashboard Summary Cards */}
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