import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";


import {
    useCreateProduct,
    useCreateProductBatch,
    useCreateInventory,
} from "@dataconnect/generated/react";

export default function CreateInventoryScreen({ navigation }) {
    
    const [productName, setProductName] = useState("");
    const [nappiCode, setNappiCode] = useState("");
    const [sku, setSku] = useState("");
    const [quantity, setQuantity] = useState("");
    const [minimumStock, setMinimumStock] = useState("");
    const [unitPrice, setUnitPrice] = useState("");
    const [expiryDate, setExpiryDate] = useState(""); 
    const [description, setDescription] = useState("");

   
    const [category, setCategory] = useState("General");
    const [manufacturerId, setManufacturerId] = useState("");
    const [supplierId, setSupplierId] = useState("");
    const [locationId, setLocationId] = useState("");

    // Mutation Hooks (Destructured properly per your architecture guide)
    const { mutateAsync: createProduct, isPending: isProductPending } = useCreateProduct();
    const { mutateAsync: createBatch, isPending: isBatchPending } = useCreateProductBatch();
    const { mutateAsync: createInventory, isPending: isInventoryPending } = useCreateInventory();

    const isPending = isProductPending || isBatchPending || isInventoryPending;

    const saveProduct = async () => {
        console.log("=== SAVE BUTTON PRESSED ===");

       
        if (!productName || !quantity || !sku || !manufacturerId || !supplierId || !locationId) {
            Alert.alert(
                "Missing Fields",
                "Please ensure Product Name, SKU, Quantity, Manufacturer, Supplier, and Warehouse are all selected."
            );
            return;
        }

        try {
            console.log("Starting 3-Step Save Process...");

            // Step 1: Create Product
            const productRes = await createProduct({
                name: productName,
                category: category,
                sku: sku,
                nappiCode: nappiCode || null,
                minimumStock: parseInt(minimumStock, 10) || 0,
                manufacturerId: manufacturerId,
            });

            const insertedProductId = productRes?.data?.product_insert?.id;
            console.log("Product Insert Result ID:", insertedProductId);

            if (insertedProductId) {
                // Step 2: Create Batch
                const batchRes = await createBatch({
                    productId: insertedProductId,
                    supplierId: supplierId,
                    batchNumber: `BATCH-${Date.now()}`,
                    quantityReceived: parseInt(quantity, 10) || 0,
                    purchasePrice: parseFloat(unitPrice) || 0.0,
                    status: "AVAILABLE", 
                    expiryDate: expiryDate || null, 
                });

                const insertedBatchId = batchRes?.data?.productBatch_insert?.id;
                console.log("Batch Insert Result ID:", insertedBatchId);

                // Step 3: Allocate to Warehouse (Inventory)
                if (insertedBatchId && locationId) {
                    await createInventory({
                        batchId: insertedBatchId,
                        locationId: locationId,
                        quantity: parseInt(quantity, 10) || 0,
                    });
                    console.log("Inventory Allocation Successful");
                }
            }

            Alert.alert("Success", "Inventory item has been fully created and allocated.");
            navigation.goBack();
        } catch (err) {
            console.error("=== SAVE FAILED ===", err);
            Alert.alert("Error", err?.message || "Failed to create inventory item.");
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

                    <Text style={styles.label}>Product Name *</Text>
                    <TextInput
                        style={styles.input}
                        value={productName}
                        onChangeText={setProductName}
                        placeholder="e.g. Cardiac Stent"
                        placeholderTextColor="#777"
                    />

                    <Text style={styles.label}>Category *</Text>
                    <View style={styles.pickerContainer}>
                        <Picker
                            selectedValue={category}
                            onValueChange={(itemValue) => setCategory(itemValue)}
                            style={styles.picker}
                            dropdownIconColor="#FFFFFF"
                        >
                            <Picker.Item label="Select Category" value="" color="#777" />
                            <Picker.Item label="Surgical Equipment" value="Surgical Equipment" />
                            <Picker.Item label="Consumables" value="Consumables" />
                            <Picker.Item label="Pharmaceuticals" value="Pharmaceuticals" />
                            <Picker.Item label="General" value="General" />
                        </Picker>
                    </View>

                    <Text style={styles.label}>Manufacturer *</Text>
                    <View style={styles.pickerContainer}>
                        <Picker
                            selectedValue={manufacturerId}
                            onValueChange={(itemValue) => setManufacturerId(itemValue)}
                            style={styles.picker}
                            dropdownIconColor="#FFFFFF"
                        >
                            <Picker.Item label="Select Manufacturer" value="" color="#777" />
                            {/* In the future, map your useListManufacturers data here: */}
                            <Picker.Item label="Medtronic (Mock)" value="550e8400-e29b-41d4-a716-446655440000" />
                        </Picker>
                    </View>

                    <Text style={styles.label}>NAPPI Code</Text>
                    <TextInput
                        style={styles.input}
                        value={nappiCode}
                        onChangeText={setNappiCode}
                        placeholder="1234567890123"
                        placeholderTextColor="#777"
                    />

                    <Text style={styles.label}>SKU *</Text>
                    <TextInput
                        style={styles.input}
                        value={sku}
                        onChangeText={setSku}
                        placeholder="INV-00001"
                        placeholderTextColor="#777"
                    />
                </View>

                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Supplier & Warehouse</Text>

                    <Text style={styles.label}>Supplier *</Text>
                    <View style={styles.pickerContainer}>
                        <Picker
                            selectedValue={supplierId}
                            onValueChange={(itemValue) => setSupplierId(itemValue)}
                            style={styles.picker}
                            dropdownIconColor="#FFFFFF"
                        >
                            <Picker.Item label="Select Supplier" value="" color="#777" />
                            <Picker.Item label="Global Med Supplies (Mock)" value="123e4567-e89b-12d3-a456-426614174000" />
                        </Picker>
                    </View>

                    <Text style={styles.label}>Warehouse *</Text>
                    <View style={styles.pickerContainer}>
                        <Picker
                            selectedValue={locationId}
                            onValueChange={(itemValue) => setLocationId(itemValue)}
                            style={styles.picker}
                            dropdownIconColor="#FFFFFF"
                        >
                            <Picker.Item label="Select Warehouse" value="" color="#777" />
                            <Picker.Item label="Johannesburg Main (Mock)" value="987e6543-e21b-12d3-a456-426614174000" />
                        </Picker>
                    </View>
                </View>

                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Stock Information</Text>

                    <Text style={styles.label}>Quantity *</Text>
                    <TextInput
                        style={styles.input}
                        value={quantity}
                        onChangeText={setQuantity}
                        placeholder="250"
                        placeholderTextColor="#777"
                        keyboardType="numeric"
                    />

                    <Text style={styles.label}>Minimum Stock</Text>
                    <TextInput
                        style={styles.input}
                        value={minimumStock}
                        onChangeText={setMinimumStock}
                        placeholder="20"
                        placeholderTextColor="#777"
                        keyboardType="numeric"
                    />

                    <Text style={styles.label}>Unit Price (R)</Text>
                    <TextInput
                        style={styles.input}
                        value={unitPrice}
                        onChangeText={setUnitPrice}
                        placeholder="1450.00"
                        placeholderTextColor="#777"
                        keyboardType="decimal-pad"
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
    pickerContainer: {
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#333333",
        backgroundColor: "#181818",
        marginBottom: 12,
        overflow: "hidden",
    },
    picker: {
        height: 56,
        color: "#FFFFFF",
    },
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