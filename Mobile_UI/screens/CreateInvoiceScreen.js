import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
    Modal,
    ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    useGetInvoiceFormData,
    useCreateInvoice,
    useCreateInvoiceItem,
    useUpdateInvoice,
    useDeleteDraftInvoice,
} from "@dataconnect/generated/react";
import { getInvoiceByNumber } from "@dataconnect/generated";

const WHOLE_NUMBER = /^\d+$/;
const AMOUNT = /^\d+(\.\d{1,2})?$/;

// A new invoice starts as a draft or waiting for payment, and later statuses are set with Edit
const STATUS_OPTIONS = [
    { value: "DRAFT", label: "Draft" },
    { value: "PENDING", label: "Pending" },
];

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

// A real calendar date written as YYYY-MM-DD, so 2027-02-30 is turned away
function isRealDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export default function CreateInvoiceScreen({ navigation }) {
    const [invoiceNumber, setInvoiceNumber] = useState(
        `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
    );
    const [hospitalId, setHospitalId] = useState("");
    const [orderId, setOrderId] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [status, setStatus] = useState("PENDING");
    const [lines, setLines] = useState([EMPTY_LINE]);
    const [productPickerIndex, setProductPickerIndex] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Hospitals, orders and only the active products, as Web's invoice form uses
    const { data: formData, isPending: isFormDataPending } = useGetInvoiceFormData();
    const hospitals = formData?.hospitals ?? [];
    const products = formData?.products ?? [];
    // Only the chosen hospital's orders can be linked, and never a cancelled one
    const hospitalOrders = hospitalId
        ? (formData?.orders ?? []).filter(
            (o) => o.hospital?.id === hospitalId && o.status !== "CANCELLED"
        )
        : [];

    const { mutateAsync: createInvoice } = useCreateInvoice();
    const { mutateAsync: createInvoiceItem } = useCreateInvoiceItem();
    const { mutateAsync: updateInvoice } = useUpdateInvoice();
    const { mutateAsync: deleteDraftInvoice } = useDeleteDraftInvoice();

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
        if (!invoiceNumber.trim()) {
            return ["Missing Information", "Please enter an invoice number."];
        }
        if (!dueDate.trim()) {
            return ["Missing Information", "Please enter a due date."];
        }
        if (!isRealDate(dueDate.trim())) {
            return ["Invalid Information", "Due Date must be a real date written as YYYY-MM-DD."];
        }
        if (!hospitalId) {
            return ["Missing Information", "Please select a hospital from the list."];
        }
        if (lines.length === 0 || lines.some((line) => !line.productId)) {
            return ["Missing Information", "Please select a product for each line item."];
        }
        // An invoice can hold each product only once, and two lines could have different prices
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

    const saveInvoice = async () => {
        if (isSubmitting) return;

        const problem = findProblem();
        if (problem) {
            Alert.alert(...problem);
            return;
        }

        setIsSubmitting(true);
        const number = invoiceNumber.trim();
        // Set once the invoice exists, so a failure after that knows there is a draft to undo
        let newInvoiceId = null;

        try {
            // The number is checked first, so a taken number is never saved
            const existing = await getInvoiceByNumber({ invoiceNumber: number });
            if (existing.data?.invoices?.length > 0) {
                Alert.alert(
                    "Duplicate Invoice",
                    `Invoice number ${number} already exists. Please use a unique invoice number.`
                );
                return;
            }

            // Saved as a draft first, so it can be undone if a line fails
            // The server records the signed-in user as the invoice's creator
            const result = await createInvoice({
                invoiceNumber: number,
                hospitalId,
                orderId: orderId || undefined,
                status: "DRAFT",
                dueDate: dueDate.trim(),
                subtotal,
                tax,
                total,
            });
            newInvoiceId = result.invoice_insert.id;

            // Each line is saved against the new invoice, which is undone below if any line fails
            for (const line of lines) {
                await createInvoiceItem({
                    invoiceId: newInvoiceId,
                    productId: line.productId,
                    quantity: toQuantity(line.quantity),
                    unitPrice: toPrice(line.unitPrice),
                });
            }

            // The invoice only gets the chosen status now that every line is saved
            if (status !== "DRAFT") {
                try {
                    await updateInvoice({ id: newInvoiceId, status });
                } catch (statusError) {
                    // Every line is saved, so the complete invoice is kept as a draft rather than deleted
                    console.error("Failed to set the new invoice's status:", statusError);
                    Alert.alert(
                        "Saved as Draft",
                        `Invoice ${number} was saved as a Draft, but its status could not be set to Pending. Please change it with Edit.`
                    );
                    // Back to the list, so the invoice isn't created a second time with the same number
                    navigation.goBack();
                    return;
                }
            }

            Alert.alert("Success", "Invoice created successfully.");
            navigation.goBack();
        } catch (error) {
            // Log the real error, but only tell the user what happened, never the database's text
            console.error("Failed to create invoice:", error);

            if (newInvoiceId) {
                // A line failed after the invoice was created, so delete the draft and the lines already saved
                try {
                    await deleteDraftInvoice({ id: newInvoiceId });
                } catch (cleanupError) {
                    console.error("Failed to delete the partly created invoice:", cleanupError);
                    Alert.alert(
                        "Error",
                        "The invoice may have been partially created. Please check the invoices list before trying again."
                    );
                    return;
                }
            }

            Alert.alert("Error", "Could not create the invoice. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    // One choice in an inline list, marked as a radio button so its selected and locked states can be read out
    const renderChoice = ({ key, label, selected, onPress, disabled = false }) => (
        <TouchableOpacity
            key={key}
            style={[styles.listItem, selected && styles.listItemSelected]}
            onPress={onPress}
            disabled={disabled}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected, disabled }}
        >
            <Ionicons
                name={selected ? "checkmark-circle" : "ellipse-outline"}
                size={18}
                color={selected ? "#22C55E" : "#777"}
            />
            <Text style={styles.itemText}>{label}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
        <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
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
                    accessibilityLabel="Invoice Number"
                />

                <Text style={styles.label}>Hospital Selection *</Text>
                {isFormDataPending ? (
                    <ActivityIndicator color="#1565C0" />
                ) : (
                    <View style={styles.listContainer}>
                        {hospitals.map((h) =>
                            renderChoice({
                                key: h.id,
                                label: h.name,
                                selected: hospitalId === h.id,
                                onPress: () => setHospitalId(h.id),
                                // Locked while an order is linked, so the invoice can't end up with another hospital's order
                                disabled: !!orderId,
                            })
                        )}
                    </View>
                )}

                <Text style={styles.label}>Order Reference (Optional)</Text>
                {hospitalId ? (
                    <View style={styles.listContainer}>
                        {renderChoice({
                            key: "none",
                            label: "None",
                            selected: !orderId,
                            onPress: () => setOrderId(""),
                        })}
                        {hospitalOrders.map((o) =>
                            renderChoice({
                                key: o.id,
                                label: `${o.orderNumber} (R${o.total?.toFixed(2) || "0.00"})`,
                                selected: orderId === o.id,
                                onPress: () => setOrderId(o.id),
                            })
                        )}
                    </View>
                ) : (
                    // Nothing to choose from until a hospital is picked
                    <Text style={styles.hintText}>Select a hospital to see its orders.</Text>
                )}

                <Text style={styles.label}>Due Date *</Text>
                <TextInput
                    style={styles.input}
                    value={dueDate}
                    onChangeText={setDueDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#777"
                    accessibilityLabel="Due Date"
                />

                <Text style={styles.label}>Invoice Status</Text>
                <View style={styles.listContainer}>
                    {STATUS_OPTIONS.map((option) =>
                        renderChoice({
                            key: option.value,
                            label: option.label,
                            selected: status === option.value,
                            onPress: () => setStatus(option.value),
                        })
                    )}
                </View>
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
                                        style={{ padding: 6 }}
                                    >
                                        <Ionicons name="trash-outline" size={20} color="#EF4444" />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    );
                })}

                <TouchableOpacity style={styles.addLineButton} onPress={handleAddLine}>
                    <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
                    <Text style={styles.addLineText}>Add Line Item</Text>
                </TouchableOpacity>
            </View>

            {/* Authoritative Totals */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Authoritative Totals</Text>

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

            {/* Product pop-up for the line being changed, the same pattern Create Quotation uses */}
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
        </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#111111" },
    scrollView: { flex: 1 },
    content: { padding: 20, paddingBottom: 32 },
    header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 25 },
    title: { color: "#FFFFFF", fontSize: 26, fontWeight: "700" },
    card: { backgroundColor: "#1E1E1E", borderRadius: 18, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: "#2F2F2F" },
    sectionTitle: { color: "#FFFFFF", fontSize: 18, fontWeight: "700", marginBottom: 16 },
    label: { color: "#CCCCCC", fontSize: 14, fontWeight: "600", marginBottom: 6, marginTop: 10 },
    input: { height: 50, borderRadius: 12, borderWidth: 1, borderColor: "#333333", backgroundColor: "#181818", color: "#FFFFFF", paddingHorizontal: 16, fontSize: 15 },
    selectButton: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    placeholderText: { color: "#777777", fontSize: 15 },
    hintText: { color: "#888888", fontSize: 14, marginBottom: 8 },
    listContainer: { gap: 6, marginBottom: 8 },
    listItem: { flexDirection: "row", alignItems: "center", backgroundColor: "#282828", padding: 10, borderRadius: 10, gap: 8 },
    listItemSelected: { borderColor: "#22C55E", borderWidth: 1.5, backgroundColor: "#1A2E1E" },
    itemText: { color: "#FFFFFF", fontSize: 14, fontWeight: "500" },
    lineItemRow: { backgroundColor: "#282828", padding: 10, borderRadius: 10, marginBottom: 10 },
    lineFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 10 },
    productName: { color: "#FFFFFF", fontSize: 14, fontWeight: "600" },
    productSubtotal: { color: "#22C55E", fontSize: 13, fontWeight: "700" },
    addLineButton: { backgroundColor: "#1565C0", height: 46, borderRadius: 10, justifyContent: "center", alignItems: "center", flexDirection: "row", marginTop: 10 },
    addLineText: { color: "#FFFFFF", fontWeight: "700", marginLeft: 6, fontSize: 15 },
    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 20 },
    modalContent: { backgroundColor: "#1E1E1E", borderRadius: 16, padding: 20, maxHeight: "70%" },
    dropdownOption: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#333333" },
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
