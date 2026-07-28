import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";

export default function ShipmentTrackingScreen({ navigation }) {
    const [shipments, setShipments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchShipments();
    }, []);

    const fetchShipments = async () => {
        try {
            setLoading(true);
            // Replace with Data Connect query:
            // const res = await getActiveShipments();
            // setShipments(res.data.shipments);

            setShipments([]);
        } catch (error) {
            console.error("Error fetching shipments:", error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "IN_TRANSIT":
                return "#42A5F5";
            case "DELIVERED":
                return "#4CAF50";
            case "DELAYED":
            case "CANCELLED":
                return "#FF9800";
            default:
                return "#9E9E9E";
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.navigate("Home")}>
                        <Ionicons name="arrow-back" size={28} color="#FFFFFF" />
                    </TouchableOpacity>
                    <View style={{ marginLeft: 15 }}>
                        <Text style={styles.title}>Shipment Tracking</Text>
                        <Text style={styles.subtitle}>Monitor active shipments</Text>
                    </View>
                </View>

                <View style={styles.summaryCard}>
                    <MaterialCommunityIcons name="truck-delivery" size={48} color="#42A5F5" />
                    <Text style={styles.summaryNumber}>{shipments.length}</Text>
                    <Text style={styles.summaryText}>Active Shipments</Text>
                </View>

                {loading ? (
                    <ActivityIndicator size="large" color="#1565C0" style={{ marginTop: 20 }} />
                ) : shipments.length === 0 ? (
                    <Text style={styles.emptyText}>No active shipments found.</Text>
                ) : (
                    shipments.map((shipment) => (
                        <View key={shipment.id} style={styles.card}>
                            <View style={styles.headerRow}>
                                <Text style={styles.shipmentNumber}>{shipment.shipmentNumber}</Text>
                                <View
                                    style={[
                                        styles.statusBadge,
                                        { backgroundColor: getStatusColor(shipment.status) },
                                    ]}
                                >
                                    <Text style={styles.statusText}>{shipment.status}</Text>
                                </View>
                            </View>

                            <Text style={styles.label}>Destination</Text>
                            <Text style={styles.value}>{shipment.hospital?.name || "N/A"}</Text>

                            <Text style={styles.label}>Courier</Text>
                            <Text style={styles.value}>{shipment.carrier}</Text>

                            <Text style={styles.label}>Estimated Delivery</Text>
                            <Text style={styles.value}>
                                {shipment.estimatedDelivery
                                    ? new Date(shipment.estimatedDelivery).toLocaleDateString()
                                    : "N/A"}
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

            <BottomNavigation navigation={navigation} currentScreen="Shipment Tracking" />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#111111", paddingHorizontal: 20, paddingTop: 20 },
    header: { flexDirection: "row", alignItems: "center", marginBottom: 25 },
    title: { color: "#FFFFFF", fontSize: 34, fontWeight: "700" },
    subtitle: { color: "#AAAAAA", fontSize: 16, marginTop: 6 },
    summaryCard: { backgroundColor: "#1E1E1E", borderRadius: 18, padding: 25, alignItems: "center", marginBottom: 25, borderWidth: 1, borderColor: "#2F2F2F" },
    summaryNumber: { color: "#FFFFFF", fontSize: 34, fontWeight: "700", marginTop: 12 },
    summaryText: { color: "#AAAAAA", fontSize: 16, marginTop: 6 },
    card: { backgroundColor: "#1E1E1E", borderRadius: 18, padding: 20, marginBottom: 18, borderWidth: 1, borderColor: "#2F2F2F" },
    headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
    shipmentNumber: { color: "#FFFFFF", fontSize: 20, fontWeight: "700" },
    statusBadge: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
    statusText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
    label: { color: "#888888", fontSize: 13, textTransform: "uppercase", marginTop: 10 },
    value: { color: "#FFFFFF", fontSize: 16, fontWeight: "600", marginTop: 4 },
    homeButton: { backgroundColor: "#1565C0", height: 58, borderRadius: 14, justifyContent: "center", alignItems: "center", flexDirection: "row", marginTop: 15, marginBottom: 110 },
    homeButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700", marginLeft: 10 },
    emptyText: { color: "#888888", textAlign: "center", marginTop: 20, fontSize: 16 },
});