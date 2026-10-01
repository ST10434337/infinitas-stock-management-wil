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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import {
    useCreateProductWithInventory,
    useListManufacturers,
    useListSuppliers,
    useListInventoryLocations,
    useListProducts,
} from "@dataconnect/generated/react";

// The Category option that saves no category, rather than the word "Uncategorised"
const NO_CATEGORY = "No category";

// Whole numbers of 0 or more, and amounts of 0 or more with at most 2 decimals
const WHOLE_NUMBER = /^\d+$/;
const AMOUNT = /^\d+(\.\d{1,2})?$/;

// A real calendar date written as YYYY-MM-DD, so 2027-02-30 is turned away
function isRealDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

// A field that opens a pop-up list of options, the same pattern Create Orders uses for picking a batch
function SelectField({ label, placeholder, options, value, onChange }) {
    const [open, setOpen] = useState(false);
    const selected = options.find((option) => option.value === value);

    return (
        <>
            <TouchableOpacity
                style={[styles.input, styles.selectButton]}
                accessibilityRole="button"
                accessibilityLabel={label}
                onPress={() => setOpen(true)}
            >
                <Text style={selected ? styles.selectText : styles.placeholderText}>
                    {selected ? selected.label : placeholder}
                </Text>
                <Ionicons name="chevron-down" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
                {/* Tapping outside the list closes it without changing the field */}
                <TouchableOpacity activeOpacity={1} style={styles.modalOverlay} onPress={() => setOpen(false)}>
                    {/* Catches taps on the list itself so they don't close it */}
                    <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
                        <Text style={styles.sectionTitle}>{label}</Text>
                        {/* Long lists, like manufacturers, scroll inside the pop-up */}
                        <ScrollView style={{ maxHeight: 300 }}>
                            {options.map((option) => (
                                <TouchableOpacity
                                    key={option.value ?? NO_CATEGORY}
                                    style={styles.dropdownOption}
                                    accessibilityRole="button"
                                    // Picking an option fills the field and closes the list
                                    onPress={() => {
                                        onChange(option.value);
                                        setOpen(false);
                                    }}
                                >
                                    <Text style={styles.selectText}>{option.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>
        </>
    );
}

export default function CreateInventoryScreen({ navigation }) {

    const [productName, setProductName] = useState("");
    const [nappiCode, setNappiCode] = useState("");
    const [sku, setSku] = useState("");
    const [gtin, setGtin] = useState("");
    const [unit, setUnit] = useState("");
    const [batchNumber, setBatchNumber] = useState("");
    const [quantity, setQuantity] = useState("");
    const [minimumStock, setMinimumStock] = useState("");
    const [unitPrice, setUnitPrice] = useState("");
    const [expiryDate, setExpiryDate] = useState("");
    const [description, setDescription] = useState("");

    // The ids of the chosen manufacturer, supplier and warehouse, picked by name
    const [manufacturerId, setManufacturerId] = useState(null);
    const [supplierId, setSupplierId] = useState(null);
    const [locationId, setLocationId] = useState(null);

    // null means No category
    const [category, setCategory] = useState(null);

    // Saves the product, its batch and its stock in one Data Connect transaction, like Web
    const { mutateAsync: createProductWithInventory, isPending } = useCreateProductWithInventory();

    // Options for the pop-up lists, from the database
    const { data: manufacturerData } = useListManufacturers();
    const { data: supplierData } = useListSuppliers();
    const { data: locationData } = useListInventoryLocations();
    const { data: productData } = useListProducts();

    // A manufacturer's country is shown when it has one, like Web
    const manufacturerOptions = (manufacturerData?.manufacturers ?? []).map((m) => ({
        value: m.id,
        label: m.country ? `${m.name} (${m.country})` : m.name,
    }));
    const supplierOptions = (supplierData?.suppliers ?? []).map((s) => ({ value: s.id, label: s.name }));
    const locationOptions = (locationData?.inventoryLocations ?? []).map((l) => ({ value: l.id, label: l.name }));

    // Only categories already used by products can be picked, trimmed, merged and A to Z, with blank ones left out
    const existingCategories = [
        ...new Set((productData?.products ?? []).map((p) => p.category?.trim()).filter(Boolean)),
    ].sort((a, b) => a.localeCompare(b));
    const categoryOptions = [
        { value: null, label: NO_CATEGORY },
        ...existingCategories.map((c) => ({ value: c, label: c })),
    ];

    // The first problem with the form, in the order the fields appear, or null when it can be saved
    const findProblem = () => {
        // Required text is trimmed first, so spaces alone count as empty
        const required = [
            ["Product Name", productName.trim()],
            ["Manufacturer", manufacturerId],
            ["SKU", sku.trim()],
            ["Supplier", supplierId],
            ["Warehouse", locationId],
            ["Batch Number", batchNumber.trim()],
            ["Quantity Received", quantity.trim()],
            ["Purchase Price", unitPrice.trim()],
        ];
        const missing = required.find(([, value]) => !value);
        if (missing) return ["Missing Field", `${missing[0]} is required.`];

        if (!WHOLE_NUMBER.test(quantity.trim())) {
            return ["Invalid Field", "Quantity Received must be a whole number of 0 or more."];
        }
        if (!AMOUNT.test(unitPrice.trim())) {
            return ["Invalid Field", "Purchase Price must be a number of 0 or more, with at most 2 decimals."];
        }
        if (minimumStock.trim() && !WHOLE_NUMBER.test(minimumStock.trim())) {
            return ["Invalid Field", "Minimum Stock must be a whole number of 0 or more."];
        }
        // Expiry may be blank, and may be in the past
        if (expiryDate.trim() && !isRealDate(expiryDate.trim())) {
            return ["Invalid Field", "Expiry Date must be a real date written as YYYY-MM-DD."];
        }
        return null;
    };

    const saveProduct = async () => {
        const problem = findProblem();
        if (problem) {
            Alert.alert(...problem);
            return;
        }

        try {
            // One transaction: the product, its batch and its stock are all saved, or none are
            // The database sets the received date to the save time and the batch status to AVAILABLE
            await createProductWithInventory({
                name: productName.trim(),
                sku: sku.trim(),
                manufacturerId,
                // Blank optional fields are sent as null, since a second "" GTIN or NAPPI code would clash
                gtin: gtin.trim() || null,
                nappiCode: nappiCode.trim() || null,
                description: description.trim() || null,
                category,
                unit: unit.trim() || null,
                // A blank minimum stock is saved as null rather than 0
                minimumStock: minimumStock.trim() ? Number(minimumStock.trim()) : null,
                supplierId,
                batchNumber: batchNumber.trim(),
                quantityReceived: Number(quantity.trim()),
                purchasePrice: Number(unitPrice.trim()),
                expiryDate: expiryDate.trim() || null,
                // All of the received stock is placed at this one warehouse
                locationId,
            });

            Alert.alert("Success", "Inventory item has been fully created and allocated.");
            navigation.goBack();
        } catch (err) {
            // Nothing was saved, so log the real error, show a fixed message and keep the form filled in
            console.error("Failed to add inventory:", err);
            Alert.alert("Error", "Failed to save item. Please try again.");
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
                    </TouchableOpacity>
                    <Text style={styles.title}>New Inventory Item</Text>
                    <View style={{ width: 26 }} />
                </View>

                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Product Information</Text>

                    {/* Each field's accessibility label is its visible label without the * marker, so screen readers name it */}
                    <Text style={styles.label}>Product Name *</Text>
                    <TextInput
                        style={styles.input}
                        value={productName}
                        onChangeText={setProductName}
                        placeholder="e.g. Cardiac Stent"
                        placeholderTextColor="#777"
                        accessibilityLabel="Product Name"
                    />

                    <Text style={styles.label}>Category</Text>
                    <SelectField
                        label="Category"
                        placeholder={NO_CATEGORY}
                        options={categoryOptions}
                        value={category}
                        onChange={setCategory}
                    />

                    <Text style={styles.label}>Manufacturer *</Text>
                    <SelectField
                        label="Manufacturer"
                        placeholder="Select a manufacturer"
                        options={manufacturerOptions}
                        value={manufacturerId}
                        onChange={setManufacturerId}
                    />

                    <Text style={styles.label}>NAPPI Code</Text>
                    <TextInput
                        style={styles.input}
                        value={nappiCode}
                        onChangeText={setNappiCode}
                        placeholder="1234567890123"
                        placeholderTextColor="#777"
                        accessibilityLabel="NAPPI Code"
                    />

                    <Text style={styles.label}>SKU *</Text>
                    <TextInput
                        style={styles.input}
                        value={sku}
                        onChangeText={setSku}
                        placeholder="INV-00001"
                        placeholderTextColor="#777"
                        accessibilityLabel="SKU"
                    />

                    <Text style={styles.label}>GTIN</Text>
                    <TextInput
                        style={styles.input}
                        value={gtin}
                        onChangeText={setGtin}
                        placeholder="06001234567890"
                        placeholderTextColor="#777"
                        accessibilityLabel="GTIN"
                    />

                    <Text style={styles.label}>Unit</Text>
                    <TextInput
                        style={styles.input}
                        value={unit}
                        onChangeText={setUnit}
                        placeholder="e.g. Box of 24"
                        placeholderTextColor="#777"
                        accessibilityLabel="Unit"
                    />
                </View>

                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Supplier & Warehouse</Text>

                    <Text style={styles.label}>Supplier *</Text>
                    <SelectField
                        label="Supplier"
                        placeholder="Select a supplier"
                        options={supplierOptions}
                        value={supplierId}
                        onChange={setSupplierId}
                    />

                    <Text style={styles.label}>Warehouse *</Text>
                    <SelectField
                        label="Warehouse"
                        placeholder="Select a warehouse"
                        options={locationOptions}
                        value={locationId}
                        onChange={setLocationId}
                    />
                </View>

                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Stock Information</Text>

                    <Text style={styles.label}>Batch Number *</Text>
                    <TextInput
                        style={styles.input}
                        value={batchNumber}
                        onChangeText={setBatchNumber}
                        placeholder="e.g. B-2026-001"
                        placeholderTextColor="#777"
                        accessibilityLabel="Batch Number"
                    />

                    <Text style={styles.label}>Quantity Received *</Text>
                    <TextInput
                        style={styles.input}
                        value={quantity}
                        onChangeText={setQuantity}
                        placeholder="250"
                        placeholderTextColor="#777"
                        keyboardType="numeric"
                        accessibilityLabel="Quantity Received"
                    />

                    <Text style={styles.label}>Minimum Stock</Text>
                    <TextInput
                        style={styles.input}
                        value={minimumStock}
                        onChangeText={setMinimumStock}
                        placeholder="20"
                        placeholderTextColor="#777"
                        keyboardType="numeric"
                        accessibilityLabel="Minimum Stock"
                    />

                    <Text style={styles.label}>Purchase Price (R) *</Text>
                    <TextInput
                        style={styles.input}
                        value={unitPrice}
                        onChangeText={setUnitPrice}
                        placeholder="1450.00"
                        placeholderTextColor="#777"
                        keyboardType="decimal-pad"
                        accessibilityLabel="Purchase Price"
                    />
                </View>

                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Additional Information</Text>

                    <Text style={styles.label}>Expiry Date (YYYY-MM-DD)</Text>
                    <TextInput
                        style={styles.input}
                        value={expiryDate}
                        onChangeText={setExpiryDate}
                        placeholder="2027-12-31"
                        placeholderTextColor="#777"
                        accessibilityLabel="Expiry Date"
                    />

                    <Text style={styles.label}>Description</Text>
                    <TextInput
                        style={[styles.input, { height: 120 }]}
                        value={description}
                        onChangeText={setDescription}
                        placeholder="Enter product description..."
                        placeholderTextColor="#777"
                        multiline
                        textAlignVertical="top"
                        accessibilityLabel="Description"
                    />
                </View>

                <TouchableOpacity
                    style={[styles.saveButton, isPending && { opacity: 0.6 }]}
                    onPress={saveProduct}
                    disabled={isPending}
                >
                    <Ionicons name="save-outline" size={22} color="#FFFFFF" />
                    <Text style={styles.saveButtonText}>
                        {isPending ? "Saving..." : "Save Inventory Item"}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="arrow-back-outline" size={22} color="#FFFFFF" />
                    <Text style={styles.backButtonText}>Back to Inventory</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#111111",
        paddingHorizontal: 20,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 20,
        marginBottom: 25,
    },
    title: {
        color: "#FFFFFF",
        fontSize: 26,
        fontWeight: "700",
    },
    card: {
        backgroundColor: "#1E1E1E",
        borderRadius: 18,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: "#2F2F2F",
    },
    sectionTitle: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 20,
    },
    label: {
        color: "#CCCCCC",
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 8,
        marginTop: 10,
    },
    input: {
        height: 56,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#333333",
        backgroundColor: "#181818",
        color: "#FFFFFF",
        paddingHorizontal: 16,
        fontSize: 16,
        marginBottom: 12,
    },
    // Pop-up list fields, laid out like the text inputs with the pop-up styled like Create Orders'
    selectButton: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    selectText: { color: "#FFFFFF", fontSize: 16 },
    placeholderText: { color: "#777", fontSize: 16 },
    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 20 },
    modalContent: { backgroundColor: "#1E1E1E", borderRadius: 16, padding: 20, maxHeight: "70%" },
    dropdownOption: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#333333" },
    saveButton: {
        backgroundColor: "#D32F2F",
        height: 60,
        borderRadius: 16,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 10,
        marginBottom: 20,
        elevation: 5,
    },
    saveButtonText: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "700",
        marginLeft: 10,
    },
    backButton: {
        height: 56,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#3A3A3A",
        backgroundColor: "#1E1E1E",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 50,
    },
    backButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
        marginLeft: 10,
    },
});