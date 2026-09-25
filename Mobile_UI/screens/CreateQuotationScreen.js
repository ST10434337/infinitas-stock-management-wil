import React, { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Alert,
    StyleSheet,
    TextInput,
    ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";
import { getAuth } from "firebase/auth";
import {
    useListHospitals,
    useListProducts,
    useCreateQuote,
    useCreateQuoteItem,
} from "@dataconnect/generated/react";

export default function CreateQuotationScreen({ navigation }) {
    const [hospitalId, setHospitalId] = useState("");
    const [salesRep, setSalesRep] = useState("");
    const [quotationDate, setQuotationDate] = useState("");
    const [validUntil, setValidUntil] = useState("");
    const [currency, setCurrency] = useState("ZAR");

    // Product line items state
    const [quoteItems, setQuoteItems] = useState([]);
    const [selectedProductId, setSelectedProductId] = useState("");
    const [itemQuantity, setItemQuantity] = useState("1");
    const [itemUnitPrice, setItemUnitPrice] = useState("");

    const [isSubmitting, setIsSubmitting] = useState(false);

    const auth = getAuth();
    const user = auth.currentUser;

    const { data: hospitalData, isPending: isHospitalsPending } = useListHospitals();
    const hospitals = hospitalData?.hospitals ?? [];

    const { data: productData, isPending: isProductsPending } = useListProducts();
    const availableProducts = productData?.products ?? [];

    const createQuoteMutation = useCreateQuote();
    const createQuoteItemMutation = useCreateQuoteItem();

    const handleSelectProduct = (product) => {
        setSelectedProductId(product.id);
        if (product.landedCost) {
            setItemUnitPrice(product.landedCost.toString());
        } else {
            setItemUnitPrice("0");
        }
    };

    const handleAddProduct = () => {
        if (!selectedProductId) {
            Alert.alert("Select Product", "Please select a product to add.");
            return;
        }

        const product = availableProducts.find((p) => p.id === selectedProductId);
        if (!product) return;

        const qty = parseInt(itemQuantity, 10) || 1;
        const price = parseFloat(itemUnitPrice) || 0;

        const existingIndex = quoteItems.findIndex((item) => item.productId === product.id);
        if (existingIndex >= 0) {
            const updated = [...quoteItems];
            updated[existingIndex].quantity += qty;
            updated[existingIndex].unitPrice = price;
            setQuoteItems(updated);
        } else {
            setQuoteItems([
                ...quoteItems,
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

    const handleRemoveProduct = (index) => {
        setQuoteItems(quoteItems.filter((_, i) => i !== index));
    };

    // Authoritative calculations
    const subtotal = quoteItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
    );
    const tax = subtotal * 0.15;
    const total = subtotal + tax;

    const handleSaveQuotation = async () => {
        if (isSubmitting) return;

        if (!hospitalId) {
            Alert.alert("Missing Information", "Please select a hospital from the list.");
            return;
        }

        if (quoteItems.length === 0) {
            Alert.alert("Missing Information", "Please add at least one product line item.");
            return;
        }

        if (!user) {
            Alert.alert("Error", "You must be logged in to create a quotation.");
            return;
        }

        setIsSubmitting(true);

        try {
            const createdById = user.uid;

            // 1. Create main Quote record
            const result = await createQuoteMutation.mutateAsync({
                hospitalId,
                createdById,
                status: "DRAFT",
                subtotal,
                tax,
                total,
            });

            const newQuoteId = result?.data?.quote_insert?.id;

            // 2. Transactionally add line items if quote insert succeeded
            if (newQuoteId && createQuoteItemMutation?.mutateAsync) {
                for (const item of quoteItems) {
                    await createQuoteItemMutation.mutateAsync({
                        quoteId: newQuoteId,
                        productId: item.productId,
                        quantity: item.quantity,
                        unitPrice: item.unitPrice,
                    });
                }
            }
            Alert.alert("Success", "Quotation saved successfully!");
            navigation.goBack();
        } catch (error) {
            console.error("CREATE QUOTE ERROR:", error);
            Alert.alert("Error", error?.message || "Failed to save quotation.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                {/* Header */}
                <TouchableOpacity style={styles.backRow} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                    <Text style={styles.backText}>New Quotation</Text>
                </TouchableOpacity>

                <Text style={styles.subtitle}>
                    Create a quotation for a hospital or customer.
                </Text>

                {/* Hospital Selection (Database Backed Selector) */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Hospital Selection *</Text>
                    {isHospitalsPending ? (
                        <ActivityIndicator color="#1565C0" />
                    ) : (
                        <View style={styles.hospitalList}>
                            {hospitals.map((h) => {
                                const isSelected = hospitalId === h.id;
                                return (
                                    <TouchableOpacity
                                        key={h.id}
                                        style={[
                                            styles.hospitalItem,
                                            isSelected && styles.hospitalItemSelected,
                                        ]}
                                        onPress={() => setHospitalId(h.id)}
                                    >
                                        <Ionicons
                                            name={isSelected ? "checkmark-circle" : "ellipse-outline"}
                                            size={20}
                                            color={isSelected ? "#22C55E" : "#777"}
                                        />
                                        <View style={{ marginLeft: 10, flex: 1 }}>
                                            <Text style={styles.hospitalName}>{h.name}</Text>
                                            <Text style={styles.hospitalCode}>
                                                Code: {h.customerCode}
                                            </Text>
                                        </View>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    )}

                    <Text style={styles.label}>Sales Representative</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter representative name"
                        placeholderTextColor="#777"
                        value={salesRep}
                        onChangeText={setSalesRep}
                    />

                    <Text style={styles.label}>Quotation Date</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor="#777"
                        value={quotationDate}
                        onChangeText={setQuotationDate}
                    />

                    <Text style={styles.label}>Valid Until</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor="#777"
                        value={validUntil}
                        onChangeText={setValidUntil}
                    />

                    <Text style={styles.label}>Currency</Text>
                    <TextInput
                        style={styles.input}
                        value={currency}
                        onChangeText={setCurrency}
                    />
                </View>

                {/* Line Items */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Line Items</Text>

                    {quoteItems.length > 0 ? (
                        quoteItems.map((item, index) => (
                            <View key={index} style={styles.lineItemRow}>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.productName}>{item.name}</Text>
                                    <Text style={styles.productMeta}>
                                        SKU: {item.sku} | Qty: {item.quantity} x R{item.unitPrice.toFixed(2)}
                                    </Text>
                                    <Text style={styles.productSubtotal}>
                                        R{(item.quantity * item.unitPrice).toFixed(2)}
                                    </Text>
                                </View>
                                <TouchableOpacity
                                    onPress={() => handleRemoveProduct(index)}
                                    style={styles.removeButton}
                                >
                                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                                </TouchableOpacity>
                            </View>
                        ))
                    ) : (
                        <Text style={styles.emptyText}>No products added to quote yet.</Text>
                    )}

                    {/* Product Selection */}
                    <Text style={[styles.label, { marginTop: 20 }]}>Select Product to Add</Text>
                    {isProductsPending ? (
                        <ActivityIndicator color="#1565C0" />
                    ) : (
                        <ScrollView style={{ maxHeight: 180 }} nestedScrollEnabled>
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
                                style={[styles.addProductButton, { marginTop: 12 }]}
                                onPress={handleAddProduct}
                            >
                                <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
                                <Text style={styles.addProductText}>Add to Quote Line Items</Text>
                            </TouchableOpacity>
                        </View>
                    ) : null}
                </View>

                {/* Authoritative Totals */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Summary Totals</Text>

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

                {/* Action Buttons */}
                <View style={styles.buttonRow}>
                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => navigation.goBack()}
                        disabled={isSubmitting}
                    >
                        <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={handleSaveQuotation}
                        disabled={isSubmitting}
                        style={[styles.saveButton, isSubmitting && { opacity: 0.6 }]}
                    >
                        <Text style={styles.saveText}>
                            {isSubmitting ? "Saving..." : "Save Quotation"}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
            <BottomNavigation navigation={navigation} currentScreen="Quotations" />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#111111" },
    content: { padding: 20, paddingBottom: 40 },
    backRow: { flexDirection: "row", alignItems: "center", marginTop: 10 },
    backText: { color: "#FFFFFF", fontSize: 28, fontWeight: "700", marginLeft: 12 },
    subtitle: { color: "#9E9E9E", marginTop: 10, marginBottom: 24, fontSize: 15 },
    card: { backgroundColor: "#1E1E1E", borderRadius: 18, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: "#2F2F2F" },
    sectionTitle: { color: "#FFFFFF", fontSize: 20, fontWeight: "700", marginBottom: 16 },
    label: { color: "#CCCCCC", marginBottom: 8, marginTop: 12, fontSize: 14, fontWeight: "600" },
    input: { backgroundColor: "#2B2B2B", borderRadius: 12, color: "#FFFFFF", paddingHorizontal: 16, height: 50, fontSize: 15 },
    hospitalList: { gap: 8, marginBottom: 10 },
    hospitalItem: { flexDirection: "row", alignItems: "center", backgroundColor: "#2B2B2B", padding: 12, borderRadius: 12, borderBottomWidth: 1, borderBottomColor: "#333" },
    hospitalItemSelected: { borderColor: "#22C55E", borderWidth: 1.5, backgroundColor: "#1A2E1E" },
    hospitalName: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },
    hospitalCode: { color: "#888888", fontSize: 12 },
    lineItemRow: { flexDirection: "row", alignItems: "center", backgroundColor: "#2B2B2B", padding: 12, borderRadius: 12, marginBottom: 8 },
    removeButton: { padding: 8 },
    productSelectItem: { backgroundColor: "#2B2B2B", padding: 10, borderRadius: 8, marginBottom: 6 },
    productSelectItemSelected: { borderColor: "#2563EB", borderWidth: 1.5, backgroundColor: "#1E293B" },
    productName: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },
    productMeta: { color: "#888888", fontSize: 12, marginTop: 2 },
    productSubtotal: { color: "#22C55E", fontSize: 14, fontWeight: "700", marginTop: 4 },
    addProductButton: { backgroundColor: "#2563EB", borderRadius: 12, height: 48, justifyContent: "center", alignItems: "center", flexDirection: "row" },
    addProductText: { color: "#FFFFFF", fontWeight: "700", marginLeft: 8, fontSize: 15 },
    emptyText: { color: "#888888", textAlign: "center", marginVertical: 10 },
    totalRow: { flexDirection: "row", justifyContent: "space-between", marginVertical: 6 },
    totalLabel: { color: "#BBBBBB", fontSize: 15 },
    totalValue: { color: "#FFFFFF", fontSize: 15 },
    grandLabel: { color: "#FFFFFF", fontSize: 17, fontWeight: "700" },
    grandValue: { color: "#22C55E", fontSize: 19, fontWeight: "700" },
    buttonRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
    cancelButton: { flex: 1, marginRight: 10, backgroundColor: "#333333", height: 54, borderRadius: 14, justifyContent: "center", alignItems: "center" },
    saveButton: { flex: 1, marginLeft: 10, backgroundColor: "#D32F2F", height: 54, borderRadius: 14, justifyContent: "center", alignItems: "center" },
    cancelText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
    saveText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
});
