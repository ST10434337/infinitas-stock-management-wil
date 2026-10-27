import React, { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    Modal,
    StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { QueryFetchPolicy } from "firebase/data-connect";

import {
    useCreateOrder,
    useCreateOrderItem,
    useTakeStockForOrder,
    useListHospitals,
    useListSalesReps,
    useGetOrderFormData,
} from "@dataconnect/generated/react";
import { getOrderFormData, listOrders } from "@dataconnect/generated";

import { combineOrderLines, isBatchUsable, validateOrderStock } from "../src/services/stockService";

const WHOLE_NUMBER = /^\d+$/;

const repName = (rep) => `${rep.firstName} ${rep.lastName}`;

// A quantity that is not a whole number counts as 0, rather than being guessed at
const toQuantity = (value) => {
    const text = String(value).trim();
    return WHOLE_NUMBER.test(text) ? Number(text) : 0;
};

// A real calendar date written as YYYY-MM-DD, so 2027-02-30 is turned away
function isRealDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export default function CreateOrdersScreen({ navigation }) {
    const [hospitalId, setHospitalId] = useState("");
    const [hospitalName, setHospitalName] = useState("");
    const [orderNumber, setOrderNumber] = useState(
        `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
    );
    const [salesRepId, setSalesRepId] = useState("");
    const [deliveryDate, setDeliveryDate] = useState("");

    const [orderItems, setOrderItems] = useState([
        { itemId: "", quantity: "1" },
    ]);

    const [hospitalDropdownVisible, setHospitalDropdownVisible] = useState(false);
    const [salesRepDropdownVisible, setSalesRepDropdownVisible] = useState(false);
    const [batchDropdownIndex, setBatchDropdownIndex] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        data: hospitalData,
        isLoading: isLoadingHospitals,
        error: hospitalError,
    } = useListHospitals();

    // Users with the Sales Rep role, of whom only active ones can be picked
    const { data: salesRepsData } = useListSalesReps();
    const salesReps = (salesRepsData?.users ?? []).filter((rep) => rep.active);
    const selectedRep = salesReps.find((rep) => rep.id === salesRepId);

    const { data: formData } = useGetOrderFormData();

    const { mutateAsync: createOrder } = useCreateOrder();
    const { mutateAsync: createOrderItem } = useCreateOrderItem();
    const { mutateAsync: takeStockForOrder } = useTakeStockForOrder();

    const hospitals = hospitalData?.hospitals || [];
    const products = formData?.products || [];

    const inventoryData = products.flatMap((product) =>
        (product.productBatches || [])
            .filter((batch) => isBatchUsable(batch))
            .map((batch) => {
                const quantity = (batch.inventory || []).reduce(
                    (total, inv) => total + (inv.quantity || 0),
                    0
                );
                return {
                    id: batch.id,
                    name: product.name,
                    nappiCode: product.nappiCode || "",
                    // ?? rather than ||, so a landed cost of 0 stays 0
                    unitPriceZAR: batch.landedCost ?? batch.purchasePrice ?? 0,
                    quantity,
                    unit: product.unit || "",
                    lotNumber: batch.lotNumber || batch.batchNumber,
                };
            })
            // A batch with nothing left can never be ordered
            .filter((batch) => batch.quantity > 0)
    );

    const handleAddItem = () => {
        setOrderItems([...orderItems, { itemId: "", quantity: "1" }]);
    };

    const handleRemoveItem = (index) => {
        setOrderItems(orderItems.filter((_, i) => i !== index));
    };

    const handleItemChange = (index, field, value) => {
        const updated = [...orderItems];
        updated[index] = { ...updated[index], [field]: value };
        setOrderItems(updated);
    };

    const getItemPrice = (itemId) => {
        const item = inventoryData.find((p) => p.id === itemId);
        return item ? item.unitPriceZAR : 0;
    };

    const calculateTotals = (items) => {
        const subtotal = items.reduce(
            (sum, item) => sum + getItemPrice(item.itemId) * toQuantity(item.quantity),
            0
        );
        const tax = subtotal * 0.15;
        return { subtotal, tax, total: subtotal + tax };
    };

    const { subtotal, tax, total } = calculateTotals(orderItems);

    const executeOrderCreation = async (itemsToProcess) => {
        setIsSubmitting(true);
        const number = orderNumber.trim();
        // Tracked so an error can say whether the order was saved and which product it stopped at
        let orderCreated = false;
        let currentProductName = "";

        try {
            // Read straight from the server, as a refetch can hand back the copy loaded earlier
            const [ordersResult, formResult] = await Promise.all([
                listOrders({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY }),
                getOrderFormData({ fetchPolicy: QueryFetchPolicy.SERVER_ONLY }),
            ]);

            const alreadyExists = (ordersResult.data?.orders ?? []).some(
                (order) => order.orderNumber?.trim().toLowerCase() === number.toLowerCase()
            );
            if (alreadyExists) {
                Alert.alert(
                    "Duplicate Order Number",
                    `Order ${number} already exists. Check the orders list or use a different order number.`
                );
                return;
            }

            const latestProducts = formResult.data?.products ?? [];
            const lines = itemsToProcess.map((i) => ({
                itemId: i.itemId,
                quantity: toQuantity(i.quantity),
            }));

            const validation = validateOrderStock(lines, latestProducts);
            if (!validation.valid) {
                const firstIssue = validation.errors[0];
                Alert.alert(
                    "Stock Problem",
                    `${firstIssue.reason}\n\nWould you like to cancel this batch only and proceed with the remaining items, or cancel the entire order?`,
                    [
                        {
                            text: "Cancel Batch & Proceed",
                            onPress: () => {
                                // Every line for this batch goes, as together they are one order item
                                const remaining = itemsToProcess.filter(
                                    (i) => i.itemId !== firstIssue.itemId
                                );
                                if (remaining.length === 0) {
                                    Alert.alert("Order Cancelled", "No items remaining in the order.");
                                    return;
                                }
                                setOrderItems(remaining);
                                executeOrderCreation(remaining);
                            },
                        },
                        {
                            text: "Cancel Order",
                            style: "cancel",
                        },
                    ]
                );
                return;
            }

            // Totals come from the lines being saved, which are fewer than the form's lines after a batch is cancelled
            const orderTotals = calculateTotals(itemsToProcess);
            const result = await createOrder({
                hospitalId,
                orderNumber: number,
                subtotal: orderTotals.subtotal,
                tax: orderTotals.tax,
                total: orderTotals.total,
                // The rep is saved by user id, with their name kept beside it since some screens still only read the name
                salesRep: repName(selectedRep),
                salesRepUserId: selectedRep.id,
                deliveryDate: deliveryDate.trim() || undefined,
            });

            const newOrderId = result.order_insert.id;
            orderCreated = true;

            // An order can hold each batch only once, so lines for the same batch are saved as one
            for (const item of combineOrderLines(lines)) {
                const batchInfo = inventoryData.find((p) => p.id === item.itemId);
                if (!batchInfo) continue;
                currentProductName = batchInfo.name;

                await createOrderItem({
                    orderId: newOrderId,
                    batchId: item.itemId,
                    quantity: item.quantity,
                    unitPrice: batchInfo.unitPriceZAR,
                });

                // Split the line across locations using the stock just read, not what was loaded when the screen opened
                const latestInventory =
                    latestProducts
                        .flatMap((product) => product.productBatches || [])
                        .find((batch) => batch.id === item.itemId)?.inventory ?? [];

                let remainingToDeduct = item.quantity;
                for (const invLoc of latestInventory) {
                    if (remainingToDeduct <= 0) break;
                    const currentQty = invLoc.quantity || 0;
                    if (currentQty <= 0) continue;

                    const deduct = Math.min(currentQty, remainingToDeduct);

                    if (invLoc.location?.id) {
                        // Reduces the stock and records the movement together, and fails if the location no longer has enough
                        await takeStockForOrder({
                            batchId: item.itemId,
                            locationId: invLoc.location.id,
                            quantity: deduct,
                            notes: `Mobile Order ${number} decrement`,
                        });
                    }

                    remainingToDeduct -= deduct;
                }
            }

            Alert.alert("Success", "Order has been created successfully.");
            navigation.goBack();
        } catch (error) {
            // Log the real error, but only tell the user what happened, never the database's text
            console.error("Failed to create order:", error);
            Alert.alert(
                "Error",
                orderCreated
                    ? `Order ${number} was created, but it could not be fully completed for ${currentProductName}. Check the order in the orders list.`
                    : `Could not create order ${number}. Please try again.`
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const saveOrder = () => {
        if (!hospitalId) {
            Alert.alert("Missing Information", "Please select a hospital.");
            return;
        }

        if (!selectedRep) {
            Alert.alert("Missing Information", "Please select a sales representative.");
            return;
        }

        if (!orderNumber.trim()) {
            Alert.alert("Missing Information", "Please enter an order number.");
            return;
        }

        if (deliveryDate.trim() && !isRealDate(deliveryDate.trim())) {
            Alert.alert("Invalid Information", "Delivery Date must be a real date written as YYYY-MM-DD.");
            return;
        }

        if (orderItems.length === 0 || orderItems.some((i) => !i.itemId)) {
            Alert.alert("Missing Information", "Please select a product batch for each line item.");
            return;
        }

        const invalidLine = orderItems.findIndex((i) => toQuantity(i.quantity) <= 0);
        if (invalidLine !== -1) {
            Alert.alert("Invalid Information", `Quantity on line ${invalidLine + 1} must be a whole number greater than 0.`);
            return;
        }

        executeOrderCreation(orderItems);
    };

    const selectHospital = (hospital) => {
        setHospitalId(hospital.id);
        setHospitalName(hospital.name);
        setHospitalDropdownVisible(false);
    };

    return (
        <SafeAreaView style={styles.container}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.title}>New Order</Text>
                <View style={{ width: 26 }} />
            </View>

            {/* Customer Information */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Customer Information</Text>

                <Text style={styles.label}>Hospital *</Text>
                <TouchableOpacity
                    style={styles.input}
                    onPress={() => setHospitalDropdownVisible(true)}
                    accessibilityRole="button"
                    accessibilityLabel="Hospital"
                >
                    <Text style={{ color: hospitalName ? "#FFFFFF" : "#777", fontSize: 16 }}>
                        {hospitalName || "Select hospital"}
                    </Text>
                    <Ionicons name="chevron-down" size={20} color="#FFFFFF" />
                </TouchableOpacity>

                {/* Hospital Dropdown Modal */}
                <Modal
                    visible={hospitalDropdownVisible}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setHospitalDropdownVisible(false)}
                >
                    <TouchableOpacity
                        activeOpacity={1}
                        style={styles.modalOverlay}
                        onPress={() => setHospitalDropdownVisible(false)}
                    >
                        <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
                            <Text style={styles.sectionTitle}>Select Hospital</Text>
                            {isLoadingHospitals && <Text style={styles.label}>Loading hospitals...</Text>}
                            {hospitalError && <Text style={styles.label}>Failed to load hospitals.</Text>}
                            {!isLoadingHospitals && hospitals.map((h) => (
                                <TouchableOpacity
                                    key={h.id}
                                    style={styles.dropdownOption}
                                    onPress={() => selectHospital(h)}
                                    accessibilityRole="button"
                                >
                                    <Text style={styles.dropdownOptionText}>{h.name}</Text>
                                </TouchableOpacity>
                            ))}
                        </TouchableOpacity>
                    </TouchableOpacity>
                </Modal>

                <Text style={styles.label}>Order Number *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="ORD-2026-001"
                    placeholderTextColor="#777"
                    value={orderNumber}
                    onChangeText={setOrderNumber}
                    accessibilityLabel="Order Number"
                />

                <Text style={styles.label}>Sales Representative *</Text>
                <TouchableOpacity
                    style={styles.input}
                    onPress={() => setSalesRepDropdownVisible(true)}
                    accessibilityRole="button"
                    accessibilityLabel="Sales Representative"
                >
                    <Text style={{ color: selectedRep ? "#FFFFFF" : "#777", fontSize: 16 }}>
                        {selectedRep ? repName(selectedRep) : "Select sales rep"}
                    </Text>
                    <Ionicons name="chevron-down" size={20} color="#FFFFFF" />
                </TouchableOpacity>

                {/* Sales Rep Dropdown Modal */}
                <Modal
                    visible={salesRepDropdownVisible}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setSalesRepDropdownVisible(false)}
                >
                    <TouchableOpacity
                        activeOpacity={1}
                        style={styles.modalOverlay}
                        onPress={() => setSalesRepDropdownVisible(false)}
                    >
                        <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
                            <Text style={styles.sectionTitle}>Select Sales Representative</Text>
                            {/* Picked by name, but the order stores the rep's user id as well as their name */}
                            {salesReps.map((rep) => (
                                <TouchableOpacity
                                    key={rep.id}
                                    style={styles.dropdownOption}
                                    onPress={() => {
                                        setSalesRepId(rep.id);
                                        setSalesRepDropdownVisible(false);
                                    }}
                                    accessibilityRole="button"
                                >
                                    <Text style={styles.dropdownOptionText}>{repName(rep)}</Text>
                                </TouchableOpacity>
                            ))}
                        </TouchableOpacity>
                    </TouchableOpacity>
                </Modal>

                <Text style={styles.label}>Delivery Date</Text>
                <TextInput
                    style={styles.input}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#777"
                    value={deliveryDate}
                    onChangeText={setDeliveryDate}
                    accessibilityLabel="Delivery Date"
                />
            </View>

            {/* Order Line Items */}
            <View style={styles.card}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={styles.sectionTitle}>Order Items</Text>
                    <TouchableOpacity style={styles.addButton} onPress={handleAddItem}>
                        <Ionicons name="add" size={18} color="#FFFFFF" />
                        <Text style={styles.addButtonText}>Add Line</Text>
                    </TouchableOpacity>
                </View>

                {orderItems.map((item, index) => {
                    const selectedBatch = inventoryData.find((p) => p.id === item.itemId);
                    return (
                        <View key={index} style={styles.itemRow}>
                            <Text style={styles.label}>Product Batch *</Text>
                            <TouchableOpacity
                                style={styles.input}
                                onPress={() => setBatchDropdownIndex(index)}
                                accessibilityRole="button"
                                accessibilityLabel="Product Batch"
                            >
                                <Text style={{ color: selectedBatch ? "#FFFFFF" : "#777", fontSize: 14 }}>
                                    {selectedBatch
                                        ? `${selectedBatch.name} (Lot: ${selectedBatch.lotNumber})`
                                        : "Select batch"}
                                </Text>
                                <Ionicons name="chevron-down" size={18} color="#FFFFFF" />
                            </TouchableOpacity>

                            <Modal
                                visible={batchDropdownIndex === index}
                                transparent
                                animationType="fade"
                                onRequestClose={() => setBatchDropdownIndex(null)}
                            >
                                <TouchableOpacity
                                    activeOpacity={1}
                                    style={styles.modalOverlay}
                                    onPress={() => setBatchDropdownIndex(null)}
                                >
                                    <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
                                        <Text style={styles.sectionTitle}>Select Product Batch</Text>
                                        <ScrollView style={{ maxHeight: 300 }}>
                                            {inventoryData.map((b) => (
                                                <TouchableOpacity
                                                    key={b.id}
                                                    style={styles.dropdownOption}
                                                    onPress={() => {
                                                        handleItemChange(index, "itemId", b.id);
                                                        setBatchDropdownIndex(null);
                                                    }}
                                                    accessibilityRole="button"
                                                >
                                                    <Text style={styles.dropdownOptionText}>{b.name}</Text>
                                                    <Text style={styles.dropdownSubtext}>
                                                        Lot: {b.lotNumber} | Stock: {b.quantity} | R {b.unitPriceZAR}
                                                    </Text>
                                                </TouchableOpacity>
                                            ))}
                                        </ScrollView>
                                    </TouchableOpacity>
                                </TouchableOpacity>
                            </Modal>

                            <View style={{ flexDirection: "row", gap: 10, marginTop: 10, alignItems: "center" }}>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.label}>Quantity</Text>
                                    <TextInput
                                        style={styles.input}
                                        keyboardType="number-pad"
                                        value={String(item.quantity)}
                                        onChangeText={(v) => handleItemChange(index, "quantity", v)}
                                        accessibilityLabel="Quantity"
                                    />
                                </View>
                                {orderItems.length > 1 && (
                                    <TouchableOpacity
                                        style={styles.removeButton}
                                        onPress={() => handleRemoveItem(index)}
                                    >
                                        <Ionicons name="trash-outline" size={20} color="#FF5252" />
                                    </TouchableOpacity>
                                )}
                            </View>

                            {/* Read only, from the chosen batch's price and its stock across all locations */}
                            {selectedBatch && (
                                <View style={styles.summaryRow}>
                                    {/* Wraps onto a second line on narrow screens rather than pushing the subtotal off */}
                                    <Text style={[styles.summaryLabel, { flexShrink: 1 }]}>
                                        {`Unit Price: R ${selectedBatch.unitPriceZAR.toFixed(2)} | Stock: ${selectedBatch.quantity}`}
                                    </Text>
                                    <Text style={styles.summaryValue}>
                                        {`Line Subtotal: R ${(selectedBatch.unitPriceZAR * toQuantity(item.quantity)).toFixed(2)}`}
                                    </Text>
                                </View>
                            )}
                        </View>
                    );
                })}
            </View>

            {/* Order Totals Summary */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Order Summary</Text>
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Subtotal</Text>
                    <Text style={styles.summaryValue}>R {subtotal.toFixed(2)}</Text>
                </View>
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>VAT (15%)</Text>
                    <Text style={styles.summaryValue}>R {tax.toFixed(2)}</Text>
                </View>
                <View style={[styles.summaryRow, { borderTopWidth: 1, borderColor: "#333", paddingTop: 8 }]}>
                    <Text style={[styles.summaryLabel, { fontWeight: "bold", color: "#FFF" }]}>Total</Text>
                    <Text style={[styles.summaryValue, { fontWeight: "bold", color: "#FFF" }]}>R {total.toFixed(2)}</Text>
                </View>
            </View>

            {/* Save Button */}
            <TouchableOpacity
                style={[styles.saveButton, isSubmitting && { opacity: 0.6 }]}
                onPress={saveOrder}
                disabled={isSubmitting}
            >
                <Ionicons name="save-outline" size={22} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>
                    {isSubmitting ? "Processing Order..." : "Save Order"}
                </Text>
            </TouchableOpacity>

            {/* Back Button */}
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back-outline" size={22} color="#FFFFFF" />
                <Text style={styles.backButtonText}>Back to Orders</Text>
            </TouchableOpacity>

        </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#121212" },
    scrollView: { flex: 1 },
    content: { padding: 16, paddingBottom: 32 },
    header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
    title: { fontSize: 20, fontWeight: "bold", color: "#FFFFFF" },
    card: { backgroundColor: "#1E1E1E", borderRadius: 12, padding: 16, marginBottom: 16 },
    sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#FFFFFF", marginBottom: 12 },
    label: { fontSize: 12, color: "#AAAAAA", marginBottom: 6, textTransform: "uppercase" },
    input: {
        backgroundColor: "#2A2A2A",
        borderRadius: 8,
        padding: 12,
        color: "#FFFFFF",
        marginBottom: 12,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 20 },
    modalContent: { backgroundColor: "#1E1E1E", borderRadius: 16, padding: 20, maxHeight: "70%" },
    dropdownOption: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#333333" },
    dropdownOptionText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
    dropdownSubtext: { color: "#888888", fontSize: 12, marginTop: 2 },
    addButton: { flexDirection: "row", alignItems: "center", backgroundColor: "#0066CC", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
    addButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "600", marginLeft: 4 },
    itemRow: { backgroundColor: "#252525", borderRadius: 10, padding: 12, marginBottom: 12 },
    removeButton: { padding: 10, justifyContent: "center", alignItems: "center" },
    summaryRow: { flexDirection: "row", justifyContent: "space-between", marginVertical: 4 },
    summaryLabel: { color: "#AAAAAA", fontSize: 14 },
    summaryValue: { color: "#FFFFFF", fontSize: 14 },
    saveButton: { backgroundColor: "#0066CC", borderRadius: 10, padding: 16, flexDirection: "row", justifyContent: "center", alignItems: "center", marginBottom: 12 },
    saveButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold", marginLeft: 8 },
    backButton: { backgroundColor: "#2A2A2A", borderRadius: 10, padding: 16, flexDirection: "row", justifyContent: "center", alignItems: "center" },
    backButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600", marginLeft: 8 },
});
