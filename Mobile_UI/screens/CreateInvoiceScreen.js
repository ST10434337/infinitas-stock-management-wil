import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
    ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
    useListHospitals,
    useListOrders,
    useListProducts,
    useCreateInvoice,
    useCreateInvoiceItem,
    useGetInvoiceByNumberLazy,
} from "@dataconnect/generated/react";
import { getAuth } from "firebase/auth";

export default function CreateInvoiceScreen({ navigation }) {
    const [invoiceNumber, setInvoiceNumber] = useState(
        `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
    );
    const [hospitalId, setHospitalId] = useState("");
    const [orderId, setOrderId] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [status, setStatus] = useState("PENDING");

    // Line items state
    const [invoiceItems, setInvoiceItems] = useState([]);
    const [selectedProductId, setSelectedProductId] = useState("");
    const [itemQuantity, setItemQuantity] = useState("1");
    const [itemUnitPrice, setItemUnitPrice] = useState("");

    const [isSubmitting, setIsSubmitting] = useState(false);

    const auth = getAuth();
    const user = auth.currentUser;

    const { data: hospitalData, isPending: isHospitalsPending } = useListHospitals();
    const hospitals = hospitalData?.hospitals ?? [];

    const { data: orderData, isPending: isOrdersPending } = useListOrders();
    const orders = orderData?.orders ?? [];

    const { data: productData, isPending: isProductsPending } = useListProducts();
    const availableProducts = productData?.products ?? [];

    const [checkInvoiceExists] = useGetInvoiceByNumberLazy();
    const { mutateAsync: createInvoice } = useCreateInvoice();
    const { mutateAsync: createInvoiceItem } = useCreateInvoiceItem();

    const handleSelectProduct = (product) => {
        setSelectedProductId(product.id);
        setItemUnitPrice(product.landedCost ? product.landedCost.toString() : "0");
    };

    const handleAddLineItem = () => {
        if (!selectedProductId) {
            Alert.alert("Select Product", "Please select a product to add.");
            return;
        }

        const product = availableProducts.find((p) => p.id === selectedProductId);
        if (!product) return;

        const qty = parseInt(itemQuantity, 10) || 1;
        const price = parseFloat(itemUnitPrice) || 0;

        const existingIdx = invoiceItems.findIndex((item) => item.productId === product.id);
        if (existingIdx >= 0) {
            const updated = [...invoiceItems];
            updated[existingIdx].quantity += qty;
            updated[existingIdx].unitPrice = price;
            setInvoiceItems(updated);
        } else {
            setInvoiceItems([
                ...invoiceItems,
                {
                    productId: product.id,
                    name: product.name,
                    sku: product.sku,
                    quantity: qty,
                    unitPrice: price,
                },
            ]);
        }

        setSelectedProductId("");
        setItemQuantity("1");
        setItemUnitPrice("");
    };

    const handleRemoveLineItem = (index) => {
        setInvoiceItems(invoiceItems.filter((_, i) => i !== index));
    };

    // Authoritative totals
    const subtotal = invoiceItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
    );
    const tax = subtotal * 0.15;
    const total = subtotal + tax;

    const saveInvoice = async () => {
        if (isSubmitting) return;

        if (!user) {
            Alert.alert("Error", "You must be logged in to create an invoice.");
            return;
        }

        if (!invoiceNumber.trim()) {
            Alert.alert("Missing Information", "Please enter an invoice number.");
            return;
        }

        if (!hospitalId) {
            Alert.alert("Missing Information", "Please select a hospital from the list.");
            return;
        }

        if (invoiceItems.length === 0) {
            Alert.alert("Missing Information", "Please add at least one line item.");
            return;
        }

        setIsSubmitting(true);

        try {
            // Pre-submission duplicate check
            const existingRes = await checkInvoiceExists({ invoiceNumber: invoiceNumber.trim() });
            if (existingRes.data?.invoices && existingRes.data.invoices.length > 0) {
                Alert.alert(
                    "Duplicate Invoice",
                    `An invoice with number ${invoiceNumber.trim()} already exists. Please use a unique invoice number.`
                );
                setIsSubmitting(false);
                return;
            }

            const createdById = user.uid;

            // Create Invoice
            const result = await createInvoice({
                invoiceNumber: invoiceNumber.trim(),
                hospitalId,
                createdById,
                orderId: orderId || undefined,
                status: status,
                dueDate: dueDate || undefined,
                subtotal,
                tax,
                total,
            });

            const newInvoiceId = result?.data?.invoice_insert?.id;

            // Insert line items
            if (newInvoiceId && createInvoiceItem) {
                for (const item of invoiceItems) {
                    await createInvoiceItem({
                        invoiceId: newInvoiceId,
                        productId: item.productId,
                        quantity: item.quantity,
                        unitPrice: item.unitPrice,
                    });
                }
            }

            Alert.alert("Success", "Invoice created successfully.");
            navigation.goBack();
        } catch (error) {
            console.error("CREATE INVOICE ERROR:", error);
            Alert.alert("Error", error?.message || "Failed to create invoice.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <ScrollView
            style={styles.container}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 40 }}
        >
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.title}>New Invoice</Text>
                <View style={{ width: 26 }} />
            </View>

            {/* Invoice Details */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Invoice Details</Text>

                <Text style={styles.label}>Invoice Number *</Text>
                <TextInput
                    style={styles.input}
                    value={invoiceNumber}
                    onChangeText={setInvoiceNumber}
                    placeholder="INV-1004"
                    placeholderTextColor="#777"
                />

                <Text style={styles.label}>Hospital Selection *</Text>
                {isHospitalsPending ? (
                    <ActivityIndicator color="#1565C0" />
                ) : (
                    <View style={styles.listContainer}>
                        {hospitals.map((h) => {
                            const isSelected = hospitalId === h.id;
                            return (
                                <TouchableOpacity
                                    key={h.id}
                                    style={[
                                        styles.listItem,
                                        isSelected && styles.listItemSelected,
                                    ]}
                                    onPress={() => setHospitalId(h.id)}
                                >
                                    <Ionicons
                                        name={isSelected ? "checkmark-circle" : "ellipse-outline"}
                                        size={18}
                                        color={isSelected ? "#22C55E" : "#777"}
                                    />
                                    <Text style={styles.itemText}>{h.name}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}

                <Text style={styles.label}>Order Reference (Optional)</Text>
                {isOrdersPending ? (
                    <ActivityIndicator color="#1565C0" />
                ) : (
                    <View style={styles.listContainer}>
                        <TouchableOpacity
                            style={[styles.listItem, !orderId && styles.listItemSelected]}
                            onPress={() => setOrderId("")}
                        >
                            <Ionicons
                                name={!orderId ? "checkmark-circle" : "ellipse-outline"}
                                size={18}
                                color={!orderId ? "#22C55E" : "#777"}
                            />
                            <Text style={styles.itemText}>None</Text>
                        </TouchableOpacity>
                        {orders.map((o) => {
                            const isSelected = orderId === o.id;
                            return (
                                <TouchableOpacity
                                    key={o.id}
                                    style={[
                                        styles.listItem,
                                        isSelected && styles.listItemSelected,
                                    ]}
                                    onPress={() => setOrderId(o.id)}
                                >
                                    <Ionicons
                                        name={isSelected ? "checkmark-circle" : "ellipse-outline"}
                                        size={18}
                                        color={isSelected ? "#22C55E" : "#777"}
                                    />
                                    <Text style={styles.itemText}>
                                        {o.orderNumber} (R{o.total?.toFixed(2) || "0.00"})
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}

                <Text style={styles.label}>Due Date</Text>
                <TextInput
                    style={styles.input}
                    value={dueDate}
                    onChangeText={setDueDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#777"
                />

                <Text style={styles.label}>Invoice Status</Text>
                <TextInput
                    style={styles.input}
                    value={status}
                    onChangeText={setStatus}
                    placeholder="PENDING"
                    placeholderTextColor="#777"
                    autoCapitalize="characters"
                />
            </View>

            {/* Line Items */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Line Items</Text>

                {invoiceItems.length > 0 ? (
                    invoiceItems.map((item, index) => (
                        <View key={index} style={styles.lineItemRow}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.productName}>{item.name}</Text>
                                <Text style={styles.productMeta}>
                                    SKU: {item.sku} | {item.quantity} x R{item.unitPrice.toFixed(2)}
                                </Text>
                                <Text style={styles.productSubtotal}>
                                    R{(item.quantity * item.unitPrice).toFixed(2)}
                                </Text>
                            </View>
                            <TouchableOpacity
                                onPress={() => handleRemoveLineItem(index)}
                                style={{ padding: 6 }}
                            >
                                <Ionicons name="trash-outline" size={20} color="#EF4444" />
                            </TouchableOpacity>
                        </View>
                    ))
                ) : (
                    <Text style={styles.emptyText}>No line items added yet.</Text>
                )}

                <Text style={[styles.label, { marginTop: 16 }]}>Select Product to Add</Text>
                {isProductsPending ? (
                    <ActivityIndicator color="#1565C0" />
                ) : (
                    <ScrollView style={{ maxHeight: 160 }} nestedScrollEnabled>
                        {availableProducts.map((p) => {
                            const isSel = selectedProductId === p.id;
                            return (
                                <TouchableOpacity
                                    key={p.id}
                                    style={[
                                        styles.productSelectItem,
                                        isSel && styles.productSelectItemSelected,
                                    ]}
                                    onPress={() => handleSelectProduct(p)}
                                >
                                    <Text style={styles.productName}>{p.name}</Text>
                                    <Text style={styles.productMeta}>SKU: {p.sku}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                )}

                {selectedProductId ? (
                    <View style={{ marginTop: 12 }}>
                        <View style={{ flexDirection: "row", gap: 10 }}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.label}>Quantity</Text>
                                <TextInput
                                    style={styles.input}
                                    value={itemQuantity}
                                    onChangeText={setItemQuantity}
                                    keyboardType="numeric"
                                />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.label}>Unit Price (ZAR)</Text>
                                <TextInput
                                    style={styles.input}
                                    value={itemUnitPrice}
                                    onChangeText={setItemUnitPrice}
                                    keyboardType="decimal-pad"
                                />
                            </View>
                        </View>

                        <TouchableOpacity
                            style={styles.addLineButton}
                            onPress={handleAddLineItem}
                        >
                            <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
                            <Text style={styles.addLineText}>Add Line Item</Text>
                        </TouchableOpacity>
                    </View>
                ) : null}
            </View>

            {/* Authoritative Totals */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Authoritative Totals</Text>

                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Subtotal</Text>
                    <Text style={styles.totalValue}>R{subtotal.toFixed(2)}</Text>
                </View>

                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>VAT (15%)</Text>
                    <Text style={styles.totalValue}>R{tax.toFixed(2)}</Text>
                </View>

                <View style={styles.totalRow}>
                    <Text style={styles.grandLabel}>Grand Total</Text>
                    <Text style={styles.grandValue}>R{total.toFixed(2)}</Text>
                </View>
            </View>

            {/* Save Button */}
            <TouchableOpacity
                style={[styles.saveButton, isSubmitting && { opacity: 0.6 }]}
                onPress={saveInvoice}
                disabled={isSubmitting}
            >
                <Ionicons name="save-outline" size={22} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>
                    {isSubmitting ? "Saving..." : "Save Invoice"}
                </Text>
            </TouchableOpacity>

            {/* Back Button */}
            <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
                disabled={isSubmitting}
            >
                <Ionicons name="arrow-back-outline" size={22} color="#FFFFFF" />
                <Text style={styles.backButtonText}>Back to Invoices</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#111111", padding: 20 },
    header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 25 },
    title: { color: "#FFFFFF", fontSize: 26, fontWeight: "700" },
    card: { backgroundColor: "#1E1E1E", borderRadius: 18, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: "#2F2F2F" },
    sectionTitle: { color: "#FFFFFF", fontSize: 18, fontWeight: "700", marginBottom: 16 },
    label: { color: "#CCCCCC", fontSize: 14, fontWeight: "600", marginBottom: 6, marginTop: 10 },
    input: { height: 50, borderRadius: 12, borderWidth: 1, borderColor: "#333333", backgroundColor: "#181818", color: "#FFFFFF", paddingHorizontal: 16, fontSize: 15 },
    listContainer: { gap: 6, marginBottom: 8 },
    listItem: { flexDirection: "row", alignItems: "center", backgroundColor: "#282828", padding: 10, borderRadius: 10, gap: 8 },
    listItemSelected: { borderColor: "#22C55E", borderWidth: 1.5, backgroundColor: "#1A2E1E" },
    itemText: { color: "#FFFFFF", fontSize: 14, fontWeight: "500" },
    lineItemRow: { flexDirection: "row", alignItems: "center", backgroundColor: "#282828", padding: 10, borderRadius: 10, marginBottom: 6 },
    productSelectItem: { backgroundColor: "#282828", padding: 8, borderRadius: 8, marginBottom: 4 },
    productSelectItemSelected: { borderColor: "#1565C0", borderWidth: 1.5, backgroundColor: "#1E293B" },
    productName: { color: "#FFFFFF", fontSize: 14, fontWeight: "600" },
    productMeta: { color: "#888888", fontSize: 12, marginTop: 2 },
    productSubtotal: { color: "#22C55E", fontSize: 13, fontWeight: "700", marginTop: 2 },
    addLineButton: { backgroundColor: "#1565C0", height: 46, borderRadius: 10, justifyContent: "center", alignItems: "center", flexDirection: "row", marginTop: 10 },
    addLineText: { color: "#FFFFFF", fontWeight: "700", marginLeft: 6, fontSize: 15 },
    emptyText: { color: "#888888", textAlign: "center", marginVertical: 8 },
    totalRow: { flexDirection: "row", justifyContent: "space-between", marginVertical: 6 },
    totalLabel: { color: "#BBBBBB", fontSize: 15 },
    totalValue: { color: "#FFFFFF", fontSize: 15 },
    grandLabel: { color: "#FFFFFF", fontSize: 17, fontWeight: "700" },
    grandValue: { color: "#22C55E", fontSize: 19, fontWeight: "700" },
    saveButton: { backgroundColor: "#1565C0", height: 56, borderRadius: 16, flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 10 },
    saveButtonText: { color: "#FFFFFF", fontSize: 18, fontWeight: "700", marginLeft: 10 },
    backButton: { backgroundColor: "#444444", height: 54, borderRadius: 16, flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 14 },
    backButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700", marginLeft: 10 },
});
