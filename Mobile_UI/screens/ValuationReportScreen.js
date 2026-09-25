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
import { useListInventory } from "@dataconnect/generated/react";

export default function ValuationReportScreen({ navigation }) {
    const {
        data,
        isPending: loading,
        error,
    } = useListInventory();

    const inventory = data?.inventories ?? [];
    const totalValue = inventory.reduce(
        (sum, item) => {
            const qty = Number(item?.quantity ?? 0);
            const cost = Number(item?.batch?.landedCost ?? item?.batch?.purchasePrice ?? 0);
            return sum + (isNaN(qty) || isNaN(cost) ? 0 : qty * cost);
        },
        0
    );

    if (error) {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.emptyText}>{error.message}</Text>
            </SafeAreaView>
        );
    }
    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.title}>Valuation Report</Text>
                <Text style={styles.subtitle}>Current inventory value</Text>

                {/* Summary Card */}
                <View style={styles.summaryCard}>
                    <MaterialCommunityIcons name="cash-multiple" size={48} color="#4CAF50" />
                    <Text style={styles.summaryTitle}>Total Inventory Value</Text>
                    <Text style={styles.summaryValue}>R {totalValue.toLocaleString()}</Text>
                </View>

                {/* Inventory List */}
                {loading ? (
                    <ActivityIndicator size="large" color="#1565C0" style={{ marginTop: 20 }} />
                ) : inventory.length === 0 ? (
                    <Text style={styles.emptyText}>No inventory records available.</Text>
                ) : (
                    inventory.map((item, index) => {
                        const price = Number(item?.batch?.landedCost ?? item?.batch?.purchasePrice ?? 0) || 0;
                        const qty = Number(item?.quantity ?? 0) || 0;
                        const itemTotal = qty * price;
                        const cardKey = item?.id || (item?.batch?.batchNumber ? `${item.batch.batchNumber}-${item?.location?.name || index}` : `inv-${index}`);

                        return (
                            <View key={cardKey} style={styles.card}>
                                <Text style={styles.productName}>{item?.batch?.product?.name || "Product"}</Text>
                                <Text style={styles.detail}>Quantity: {qty}</Text>
                                <Text style={styles.detail}>Unit Cost: R {price.toLocaleString()}</Text>
                                <Text style={styles.value}>
                                    Total Value: R {itemTotal.toLocaleString()}
                                </Text>
                            </View>
                        );
                    })
                )}

                <TouchableOpacity
                    style={styles.homeButton}
                    onPress={() => navigation.navigate("Home")}
                >
                    <Ionicons name="home-outline" size={22} color="#FFFFFF" />
                    <Text style={styles.homeButtonText}>Back to Home</Text>
                </TouchableOpacity>
            </ScrollView>

            <BottomNavigation navigation={navigation} currentScreen="Valuation Report" />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#111111", paddingHorizontal: 20, paddingTop: 20 },
    title: { color: "#FFFFFF", fontSize: 34, fontWeight: "700" },
    subtitle: { color: "#AAAAAA", fontSize: 16, marginTop: 6, marginBottom: 25 },
    summaryCard: { backgroundColor: "#1E1E1E", borderRadius: 18, padding: 25, alignItems: "center", marginBottom: 25, borderWidth: 1, borderColor: "#2F2F2F" },
    summaryTitle: { color: "#CCCCCC", fontSize: 18, marginTop: 12 },
    summaryValue: { color: "#4CAF50", fontSize: 32, fontWeight: "700", marginTop: 12 },
    card: { backgroundColor: "#1E1E1E", borderRadius: 16, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: "#2F2F2F" },
    productName: { color: "#FFFFFF", fontSize: 20, fontWeight: "700", marginBottom: 12 },
    detail: { color: "#BBBBBB", fontSize: 15, marginBottom: 6 },
    value: { color: "#4CAF50", fontSize: 17, fontWeight: "700", marginTop: 10 },
    homeButton: { backgroundColor: "#1565C0", height: 58, borderRadius: 14, justifyContent: "center", alignItems: "center", flexDirection: "row", marginTop: 15, marginBottom: 110 },
    homeButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700", marginLeft: 10 },
    emptyText: { color: "#888888", textAlign: "center", marginTop: 20, fontSize: 16 },
});