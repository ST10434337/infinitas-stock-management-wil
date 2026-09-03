import React, { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";
import { getAuth } from "firebase/auth";
import { useCreateQuote, useListProducts } from "@dataconnect/generated/react";

export default function CreateQuotationScreen({ navigation }) {
    const [hospital, setHospital] = useState("");
    const [hospitalId, setHospitalId] = useState("");
    const [salesRep, setSalesRep] = useState("");
    const [quotationDate, setQuotationDate] = useState("");
    const [validUntil, setValidUntil] = useState("");
    const [currency, setCurrency] = useState("ZAR");

    // NEW: State to hold our products
    const [products, setProducts] = useState([]);
    const [selectedProductId, setSelectedProductId] = useState("");

    const auth = getAuth();
    const user = auth.currentUser;

    const { data: productData } = useListProducts();
    const availableProducts = productData?.products ?? [];

    const { mutateAsync: createQuote, isPending: isCreateQuote } = useCreateQuote();
    
    const handleAddProduct = () => {
    if (availableProducts.length === 0) {
        Alert.alert("No Products", "No products are available.");
        return;
    }

    const product = availableProducts.find(
        (item) => item.id === selectedProductId
    );

    if (!product) {
        Alert.alert("Select Product", "Please select a product first.");
        return;
    }

    const newProduct = {
        id: product.id,
        name: product.name,
        price: 0,
        quantity: 1,
    };

        setProducts([...products, newProduct]);
        setSelectedProductId("");
    };
    const subtotal = products.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.15; // Assuming 15% VAT for ZAR
    const total = subtotal + tax;

    const handleSaveQuotation = async () => {
        console.log("SAVE QUOTATION PRESSED");

        try {
            if (!hospitalId) {
                Alert.alert("Missing Information", "Please enter a hospital.");
                return;
            }
            if (!user) {
                Alert.alert("Error", "You must be logged in to create a quotation.");
                return;
            }

            console.log("Creating quotation...");

            const createdById = user.uid;

            const result = await createQuote({
                hospitalId,
                createdById,
                status: "DRAFT",
                // Now using our dynamically calculated totals!
                subtotal: subtotal,
                tax: tax,
                total: total,
            });

            console.log("Quotation created:", result);

            Alert.alert("Success", "Quotation saved successfully!");
            navigation.goBack();
        } catch (error) {
            console.error("CREATE QUOTE ERROR:", error);
            Alert.alert("Error", error?.message || "Failed to save quotation.");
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

                {/* Quotation Details */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Quotation Details</Text>

                    <Text style={styles.label}>Customer / Hospital</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter hospital (sets ID too)"
                        placeholderTextColor="#777"
                        value={hospital}
                        onChangeText={(text) => {
                            setHospital(text);
                            setHospitalId(text); // FIX: Ensures hospitalId isn't empty so save button works
                        }}
                    />

                    <Text style={styles.label}>Sales Representative</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter representative"
                        placeholderTextColor="#777"
                        value={salesRep}
                        onChangeText={setSalesRep}
                    />

                    <Text style={styles.label}>Quotation Date</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="DD/MM/YYYY"
                        placeholderTextColor="#777"
                        value={quotationDate}
                        onChangeText={setQuotationDate}
                    />

                    <Text style={styles.label}>Valid Until</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="DD/MM/YYYY"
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

                {/* Products */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Products</Text>

                    {/* Render our product list if we have any */}
                    {products.length > 0 ? (
                        products.map((product, index) => (
                            <View key={index} style={styles.productItem}>
                                <Text style={styles.productName}>{product.name}</Text>
                                <Text style={styles.productPrice}>R{product.price.toFixed(2)} (x{product.quantity})</Text>
                                <Text style={styles.productIdText}>ID: {product.id}</Text>
                            </View>
                        ))
                    ) : (
                        <Text style={styles.emptyText}>No products added yet.</Text>
                    )}

                    {/* ADD PRODUCT BUTTON NOW HAS ONPRESS */}
                    {availableProducts.map((product) => (
                    <TouchableOpacity
                        key={product.id}
                        style={[
                            styles.productItem,
                            selectedProductId === product.id && {
                                borderWidth: 2,
                                borderColor: "#D32F2F",
                            },
                        ]}
                        onPress={() => setSelectedProductId(product.id)}
                    >
                        <Text style={styles.productName}>
                            {product.name}
                        </Text>

                        <Text style={styles.productIdText}>
                            SKU: {product.sku}
                        </Text>
                    </TouchableOpacity>
                ))}

                <TouchableOpacity
                    style={[styles.addProductButton, { marginTop: 16 }]}
                    onPress={handleAddProduct}
                >
                    <Ionicons
                        name="add-circle-outline"
                        size={22}
                        color="#FFFFFF"
                    />

                    <Text style={styles.addProductText}>
                        Add Selected Product
                    </Text>
                </TouchableOpacity>
                </View>

                {/* Totals */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Totals</Text>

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

                {/* Buttons */}
                <View style={styles.buttonRow}>
                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={styles.cancelText}>Back</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={handleSaveQuotation}
                        disabled={isCreateQuote}
                        style={[styles.saveButton, isCreateQuote && { opacity: 0.6 }]}
                    >
                        <Text style={styles.saveText}>
                            {isCreateQuote ? "Saving..." : "Save Quotation"}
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
    sectionTitle: { color: "#FFFFFF", fontSize: 20, fontWeight: "700", marginBottom: 20 },
    label: { color: "#CCCCCC", marginBottom: 8, marginTop: 14, fontSize: 15 },
    input: { backgroundColor: "#2B2B2B", borderRadius: 12, color: "#FFFFFF", paddingHorizontal: 16, height: 52, fontSize: 16 },
    addProductButton: { backgroundColor: "#D32F2F", borderRadius: 12, height: 50, justifyContent: "center", alignItems: "center", flexDirection: "row" },
    addProductText: { color: "#FFFFFF", fontWeight: "700", marginLeft: 8, fontSize: 16 },
    emptyText: { color: "#888888", textAlign: "center", marginTop: 20 },

    // NEW STYLES FOR PRODUCT LIST
    productItem: { backgroundColor: "#2B2B2B", padding: 12, borderRadius: 10, marginBottom: 10 },
    productName: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
    productPrice: { color: "#22C55E", fontSize: 14, marginTop: 4 },
    productIdText: { color: "#666666", fontSize: 10, marginTop: 4 },

    totalRow: { flexDirection: "row", justifyContent: "space-between", marginVertical: 8 },
    totalLabel: { color: "#BBBBBB", fontSize: 16 },
    totalValue: { color: "#FFFFFF", fontSize: 16 },
    grandLabel: { color: "#FFFFFF", fontSize: 18, fontWeight: "700" },
    grandValue: { color: "#22C55E", fontSize: 20, fontWeight: "700" },
    buttonRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
    cancelButton: { flex: 1, marginRight: 10, backgroundColor: "#333333", height: 54, borderRadius: 14, justifyContent: "center", alignItems: "center" },
    saveButton: { flex: 1, marginLeft: 10, backgroundColor: "#D32F2F", height: 54, borderRadius: 14, justifyContent: "center", alignItems: "center" },
    cancelText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
    saveText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
});