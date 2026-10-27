import React, { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Alert,
    Modal,
    StyleSheet,
    TextInput,
    ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    useGetQuoteFormData,
    useCreateQuote,
    useCreateQuoteItem,
    useDeleteDraftQuote,
} from "@dataconnect/generated/react";

const WHOLE_NUMBER = /^\d+$/;
const AMOUNT = /^\d+(\.\d{1,2})?$/;

const EMPTY_LINE = { productId: "", quantity: "1", unitPrice: "" };

// A quantity that is not a whole number counts as 0, rather than being guessed at
const toQuantity = (value) => {
    const text = String(value).trim();
    return WHOLE_NUMBER.test(text) ? Number(text) : 0;
};

// A price that is not a number of 0 or more with at most 2 decimals counts as 0 until it is fixed
const toPrice = (value) => {
    const text = String(value).trim();
    return AMOUNT.test(text) ? Number(text) : 0;
};

// Rand with two decimals, the same on every device
const formatRand = (value) => `R ${value.toFixed(2)}`;

const productLabel = (product) => `${product.name} (${product.sku})`;

export default function CreateQuotationScreen({ navigation }) {
    const [hospitalId, setHospitalId] = useState("");
    const [lines, setLines] = useState([EMPTY_LINE]);
    const [productPickerIndex, setProductPickerIndex] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Hospitals, and only the active products, as Web's quote form uses
    const { data: formData, isPending: isFormDataPending } = useGetQuoteFormData();
    const hospitals = formData?.hospitals ?? [];
    const products = formData?.products ?? [];

    const { mutateAsync: createQuote } = useCreateQuote();
    const { mutateAsync: createQuoteItem } = useCreateQuoteItem();
    const { mutateAsync: deleteDraftQuote } = useDeleteDraftQuote();

    const handleLineChange = (index, changes) => {
        setLines(lines.map((line, i) => (i === index ? { ...line, ...changes } : line)));
    };

    // Picking a product starts its price at the product's landed cost, which can then be changed
    const handleSelectProduct = (index, product) => {
        handleLineChange(index, { productId: product.id, unitPrice: String(product.landedCost ?? 0) });
        setProductPickerIndex(null);
    };

    const handleAddLine = () => {
        setLines([...lines, EMPTY_LINE]);
    };

    const handleRemoveLine = (index) => {
        setLines(lines.filter((_, i) => i !== index));
    };

    const subtotal = lines.reduce(
        (sum, line) => sum + toPrice(line.unitPrice) * toQuantity(line.quantity),
        0
    );
    const tax = subtotal * 0.15;
    const total = subtotal + tax;

    const findProblem = () => {
        if (!hospitalId) {
            return ["Missing Information", "Please select a hospital from the list."];
        }
        if (lines.length === 0 || lines.some((line) => !line.productId)) {
            return ["Missing Information", "Please select a product for each line item."];
        }
        // A quote can hold each product only once, and two lines could have different prices
        const productIds = lines.map((line) => line.productId);
        if (new Set(productIds).size !== productIds.length) {
            return ["Duplicate Product", "You can't select the same product twice."];
        }
        const badQuantity = lines.findIndex((line) => toQuantity(line.quantity) <= 0);
        if (badQuantity !== -1) {
            return ["Invalid Information", `Quantity on line ${badQuantity + 1} must be a whole number greater than 0.`];
        }
        const badPrice = lines.findIndex((line) => !AMOUNT.test(line.unitPrice.trim()));
        if (badPrice !== -1) {
            return ["Invalid Information", `Unit Price on line ${badPrice + 1} must be a number of 0 or more, with at most 2 decimals.`];
        }
        return null;
    };

    const handleSaveQuotation = async () => {
        if (isSubmitting) return;

        const problem = findProblem();
        if (problem) {
            Alert.alert(...problem);
            return;
        }

        setIsSubmitting(true);
        // Set once the quote exists, so a failure after that knows there is a draft to undo
        let newQuoteId = null;

        try {
            // The server records the signed-in user as the quote's creator
            const result = await createQuote({
                hospitalId,
                status: "DRAFT",
                subtotal,
                tax,
                total,
            });
            newQuoteId = result.quote_insert.id;

            // Each line is saved against the new quote, which is undone below if any line fails
            for (const line of lines) {
                await createQuoteItem({
                    quoteId: newQuoteId,
                    productId: line.productId,
                    quantity: toQuantity(line.quantity),
                    unitPrice: toPrice(line.unitPrice),
                });
            }

            Alert.alert("Success", "Quotation saved successfully!");
            navigation.goBack();
        } catch (error) {
            // Log the real error, but only tell the user what happened, never the database's text
            console.error("Failed to create quote:", error);

            if (newQuoteId) {
                // A line failed after the quote was created, so delete the draft and the lines already saved
                try {
                    await deleteDraftQuote({ id: newQuoteId });
                } catch (cleanupError) {
                    console.error("Failed to delete the partly created quote:", cleanupError);
                    Alert.alert(
                        "Error",
                        "The quote may have been partially created. Please check the quotations list before trying again."
                    );
                    return;
                }
            }

            Alert.alert("Error", "Could not create the quote. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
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
                    {isFormDataPending ? (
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
                </View>

                {/* Line Items */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Line Items</Text>

                    {lines.map((line, index) => {
                        const product = products.find((p) => p.id === line.productId);
                        return (
                            <View key={index} style={styles.lineItemRow}>
                                <Text style={styles.label}>Product *</Text>
                                <TouchableOpacity
                                    style={[styles.input, styles.selectButton]}
                                    onPress={() => setProductPickerIndex(index)}
                                    accessibilityRole="button"
                                    accessibilityLabel="Product"
                                >
                                    <Text style={product ? styles.productName : styles.placeholderText}>
                                        {product ? productLabel(product) : "Select product"}
                                    </Text>
                                    <Ionicons name="chevron-down" size={18} color="#FFFFFF" />
                                </TouchableOpacity>

                                <View style={{ flexDirection: "row", gap: 10 }}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.label}>Quantity *</Text>
                                        <TextInput
                                            style={styles.input}
                                            value={line.quantity}
                                            onChangeText={(value) => handleLineChange(index, { quantity: value })}
                                            keyboardType="number-pad"
                                            accessibilityLabel="Quantity"
                                        />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.label}>Unit Price (R) *</Text>
                                        <TextInput
                                            style={styles.input}
                                            value={line.unitPrice}
                                            onChangeText={(value) => handleLineChange(index, { unitPrice: value })}
                                            keyboardType="decimal-pad"
                                            accessibilityLabel="Unit Price"
                                        />
                                    </View>
                                </View>

                                <View style={styles.lineFooter}>
                                    {/* Read only, from the line's quantity and price */}
                                    {product ? (
                                        <Text style={styles.productSubtotal}>
                                            {`Line Subtotal: ${formatRand(toPrice(line.unitPrice) * toQuantity(line.quantity))}`}
                                        </Text>
                                    ) : (
                                        <View />
                                    )}
                                    {lines.length > 1 && (
                                        <TouchableOpacity
                                            onPress={() => handleRemoveLine(index)}
                                            style={styles.removeButton}
                                        >
                                            <Ionicons name="trash-outline" size={20} color="#EF4444" />
                                        </TouchableOpacity>
                                    )}
                                </View>
                            </View>
                        );
                    })}

                    <TouchableOpacity style={styles.addProductButton} onPress={handleAddLine}>
                        <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
                        <Text style={styles.addProductText}>Add Line</Text>
                    </TouchableOpacity>
                </View>

                {/* Authoritative Totals */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Summary Totals</Text>

                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Subtotal</Text>
                        <Text style={styles.totalValue}>{formatRand(subtotal)}</Text>
                    </View>

                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>VAT (15%)</Text>
                        <Text style={styles.totalValue}>{formatRand(tax)}</Text>
                    </View>

                    <View style={styles.totalRow}>
                        <Text style={styles.grandLabel}>Grand Total</Text>
                        <Text style={styles.grandValue}>{formatRand(total)}</Text>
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

            {/* Product pop-up for the line being changed, the same pattern Create Order uses for batches */}
            <Modal
                visible={productPickerIndex !== null}
                transparent
                animationType="fade"
                onRequestClose={() => setProductPickerIndex(null)}
            >
                <TouchableOpacity
                    activeOpacity={1}
                    style={styles.modalOverlay}
                    onPress={() => setProductPickerIndex(null)}
                >
                    <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
                        <Text style={styles.sectionTitle}>Select Product</Text>
                        <ScrollView style={{ maxHeight: 300 }}>
                            {products.map((p) => (
                                <TouchableOpacity
                                    key={p.id}
                                    style={styles.dropdownOption}
                                    onPress={() => handleSelectProduct(productPickerIndex, p)}
                                    accessibilityRole="button"
                                >
                                    <Text style={styles.productName}>{productLabel(p)}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#111111" },
    scrollView: { flex: 1 },
    content: { padding: 20, paddingBottom: 40 },
    backRow: { flexDirection: "row", alignItems: "center", marginTop: 10 },
    backText: { color: "#FFFFFF", fontSize: 28, fontWeight: "700", marginLeft: 12 },
    subtitle: { color: "#9E9E9E", marginTop: 10, marginBottom: 24, fontSize: 15 },
    card: { backgroundColor: "#1E1E1E", borderRadius: 18, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: "#2F2F2F" },
    sectionTitle: { color: "#FFFFFF", fontSize: 20, fontWeight: "700", marginBottom: 16 },
    label: { color: "#CCCCCC", marginBottom: 8, marginTop: 12, fontSize: 14, fontWeight: "600" },
    input: { backgroundColor: "#2B2B2B", borderRadius: 12, color: "#FFFFFF", paddingHorizontal: 16, height: 50, fontSize: 15 },
    selectButton: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#333333" },
    placeholderText: { color: "#777777", fontSize: 15 },
    hospitalList: { gap: 8, marginBottom: 10 },
    hospitalItem: { flexDirection: "row", alignItems: "center", backgroundColor: "#2B2B2B", padding: 12, borderRadius: 12, borderBottomWidth: 1, borderBottomColor: "#333" },
    hospitalItemSelected: { borderColor: "#22C55E", borderWidth: 1.5, backgroundColor: "#1A2E1E" },
    hospitalName: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },
    hospitalCode: { color: "#888888", fontSize: 12 },
    lineItemRow: { backgroundColor: "#252525", padding: 12, borderRadius: 12, marginBottom: 12 },
    lineFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
    removeButton: { padding: 8 },
    productName: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },
    productSubtotal: { color: "#22C55E", fontSize: 14, fontWeight: "700" },
    addProductButton: { backgroundColor: "#2563EB", borderRadius: 12, height: 48, justifyContent: "center", alignItems: "center", flexDirection: "row" },
    addProductText: { color: "#FFFFFF", fontWeight: "700", marginLeft: 8, fontSize: 15 },
    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 20 },
    modalContent: { backgroundColor: "#1E1E1E", borderRadius: 16, padding: 20, maxHeight: "70%" },
    dropdownOption: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#333333" },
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
