import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";

export default function ProductTraceabilityScreen({ navigation }) {
    const [batches, setBatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchProductTraceability();
    }, []);

    const fetchProductTraceability = async () => {
        try {
            setLoading(true);
            // Replace with Data Connect query execution:
            // const res = await getProductBatchesTraceability();
            // setBatches(res.data.productBatches);

            setBatches([]);
        } catch (error) {
            console.error("Error fetching batch traceability:", error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "AVAILABLE":
                return "#4CAF50";
            case "RESERVED":
                return "#FF9800";
            case "EXPIRED":
            case "RECALLED":
                return "#D32F2F";
            default:
                return "#1565C0";
        }
    };

    const filteredBatches = batches.filter(
        (b) =>
            b.product?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            b.product?.nappiCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            b.batchNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            b.lotNumber?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.title}>Product Traceability</Text>
                <Text style={styles.subtitle}>Track medical products by NAPPI, Batch, or Lot</Text>

                {/* Search Input */}
                <View style={styles.searchContainer}>
                    <MaterialCommunityIcons name="magnify" size={24} color="#888888" />
                    <TextInput
                        placeholder="Search by Product, NAPPI or Batch..."
                        placeholderTextColor="#777777"
                        style={styles.searchInput}
                        value={searchTerm}
                        onChangeText={setSearchTerm}
                    />
                </View>

                {loading ? (
                    <ActivityIndicator size="large" color="#1565C0" style={{ marginTop: 20 }} />
                ) : filteredBatches.length === 0 ? (
                    <Text style={styles.emptyText}>No matching products or batches found.</Text>
                ) : (
                    filteredBatches.map((item) => (
                        <View key={item.id} style={styles.card}>
                            <View style={styles.headerRow}>
                                <Text style={styles.productName}>{item.product?.name}</Text>
                                <View
                                    style={[
                                        styles.statusBadge,
                                        { backgroundColor: getStatusColor(item.status) },
                                    ]}
                                >
                                    <Text style={styles.statusText}>{item.status}</Text>
                                </View>
                            </View>

                            <Text style={styles.label}>NAPPI Code</Text>
                            <Text style={styles.value}>{item.product?.nappiCode || "N/A"}</Text>

                            <Text style={styles.label}>Batch Number</Text>
                            <Text style={styles.value}>{item.batchNumber}</Text>

                            <Text style={styles.label}>Lot Number</Text>
                            <Text style={styles.value}>{item.lotNumber || "N/A"}</Text>

                            <Text style={styles.label}>Supplier</Text>
                            <Text style={styles.value}>{item.supplier?.name || "N/A"}</Text>

                            <Text style={styles.label}>Expiry Date</Text>
                            <Text style={styles.value}>
                                {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : "N/A"}
                            </Text>
                        </View>
                    ))
                )}

                <TouchableOpacity
                    style={styles.homeButton}
                    onPress={() => navigation.navigate("Home")}
                >
                    <Ionicons name="home-outline" size={22} color="#FFFFFF" />
                    <Text style={styles.homeButtonText}>Back to Home</Text>
                </TouchableOpacity>
            </ScrollView>

            <BottomNavigation navigation={navigation} currentScreen="Product Traceability" />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#111111",
        paddingHorizontal: 20,
        paddingTop: 20
    },
    title: {
        color: "#FFFFFF",
        fontSize: 34,
        fontWeight: "700"
    },
    subtitle: { color: "#AAAAAA", fontSize: 16, marginTop: 6, marginBottom: 25 },
    searchContainer: { flexDirection: "row", alignItems: "center", backgroundColor: "#1E1E1E", borderRadius: 14, paddingHorizontal: 15, height: 55, borderWidth: 1, borderColor: "#2F2F2F", marginBottom: 20 },
    searchInput: { flex: 1, color: "#FFFFFF", fontSize: 16, marginLeft: 10 },
    card: { backgroundColor: "#1E1E1E", borderRadius: 18, padding: 20, marginBottom: 18, borderWidth: 1, borderColor: "#2F2F2F" },
    headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 },
    productName: { flex: 1, color: "#FFFFFF", fontSize: 20, fontWeight: "700", paddingRight: 12 },
    statusBadge: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
    statusText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
    label: { color: "#888888", fontSize: 13, textTransform: "uppercase", marginTop: 12 },
    value: { color: "#FFFFFF", fontSize: 16, fontWeight: "600", marginTop: 4 },
    homeButton: { backgroundColor: "#1565C0", height: 58, borderRadius: 14, justifyContent: "center", alignItems: "center", flexDirection: "row", marginTop: 15, marginBottom: 110 },
    homeButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700", marginLeft: 10 },
    emptyText: { color: "#888888", textAlign: "center", marginTop: 20, fontSize: 16 },
});