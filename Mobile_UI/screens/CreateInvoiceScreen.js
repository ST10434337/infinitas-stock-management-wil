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
import { Ionicons } from "@expo/vector-icons";
import {
    useUpsertInvoice,
    useCreateInvoice,
    useUpdateInvoice,
} from "@dataconnect/generated/react";
import { getAuth } from "firebase/auth";

export default function CreateInvoiceScreen({ navigation }) {
    const [invoiceNumber, setInvoiceNumber] = useState("");
    const [clientName, setClientName] = useState("");
    // NEW: Added state to track the actual database ID of the hospital
    const [hospitalId, setHospitalId] = useState("");

    const [quotationNumber, setQuotationNumber] = useState("");
    const [invoiceDate, setInvoiceDate] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [amount, setAmount] = useState("");
    const [vat, setVat] = useState("");
    const [status, setStatus] = useState("PENDING");
    const [notes, setNotes] = useState("");

    // Mutation Hooks
    const { mutateAsync: UpsertInvoice, isPending: isUpsertInvoice } = useUpsertInvoice();
    const { mutateAsync: CreateInvoice, isPending: isCreateInvoice } = useCreateInvoice();
    const { mutateAsync: UpdateInvoice, isPending: isUpdateInvoice } = useUpdateInvoice();

    const isPending = isUpsertInvoice || isCreateInvoice || isUpdateInvoice;

    const auth = getAuth();
    const user = auth.currentUser;

    const saveInvoice = async () => {
        if (!user) {
            Alert.alert("Error", "You must be logged in to create an invoice.");
            return;
        }
        
        // FIXED: Now we also check if hospitalId is present
        if (invoiceNumber === "" || hospitalId === "" || amount === "") {
            Alert.alert(
                "Missing Information",
                "Please complete all required fields (Invoice Number, Hospital ID, Amount)."
            );
            return;
        }

        try {
            console.log("Saving invoice to database...");

            // Convert text inputs to numbers
            const subtotalNum = Number(amount) || 0;
            const taxNum = Number(vat) || 0;
            const totalNum = subtotalNum + taxNum;

            // Make the actual API call
            await CreateInvoice({
                invoiceNumber: invoiceNumber,
                // FIXED: Now passing the actual ID from your input field!
                hospitalId: hospitalId,
                createdById: user.uid, // Valid User ID from your snippet
                status: status.toUpperCase(),
                subtotal: subtotalNum,
                tax: taxNum,
                total: totalNum,
            });

            Alert.alert("Success", "Invoice has been created.");
            navigation.goBack();

        } catch (error) {
            console.error("CREATE INVOICE ERROR:", error);
            Alert.alert("Error", error?.message || "Failed to create invoice.");
        }
    };

    return (
        <ScrollView
            style={styles.container}
            showsVerticalScrollIndicator={false}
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

                {/* FIXED: Changed to accept the Hospital ID so the database accepts it */}
                <Text style={styles.label}>Hospital ID *</Text>
                <TextInput
                    style={styles.input}
                    value={hospitalId}
                    onChangeText={setHospitalId}
                    placeholder="Paste real DB ID here (e.g. db8bf122...)"
                    placeholderTextColor="#777"
                />

                <Text style={styles.label}>Quotation Number</Text>
                <TextInput
                    style={styles.input}
                    value={quotationNumber}
                    onChangeText={setQuotationNumber}
                    placeholder="QUO-2026-004"
                    placeholderTextColor="#777"
                />
            </View>

            {/* Dates */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Dates</Text>

                <Text style={styles.label}>Invoice Date</Text>
                <TextInput
                    style={styles.input}
                    value={invoiceDate}
                    onChangeText={setInvoiceDate}
                    placeholder="30 Jul 2026"
                    placeholderTextColor="#777"
                />

                <Text style={styles.label}>Due Date</Text>
                <TextInput
                    style={styles.input}
                    value={dueDate}
                    onChangeText={setDueDate}
                    placeholder="30 Aug 2026"
                    placeholderTextColor="#777"
                />
            </View>

            {/* Financial */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Financial Information</Text>

                <Text style={styles.label}>Invoice Amount (Subtotal) *</Text>
                <TextInput
                    style={styles.input}
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="decimal-pad"
                    placeholder="1500"
                    placeholderTextColor="#777"
                />

                <Text style={styles.label}>VAT</Text>
                <TextInput
                    style={styles.input}
                    value={vat}
                    onChangeText={setVat}
                    keyboardType="decimal-pad"
                    placeholder="225"
                    placeholderTextColor="#777"
                />

                <Text style={styles.label}>Status</Text>
                <TextInput
                    style={styles.input}
                    value={status}
                    onChangeText={setStatus}
                    placeholder="DRAFT"
                    placeholderTextColor="#777"
                    autoCapitalize="characters"
                />
            </View>

            {/* Notes */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Additional Notes</Text>
                <TextInput
                    style={[styles.input, { height: 120 }]}
                    multiline
                    textAlignVertical="top"
                    value={notes}
                    onChangeText={setNotes}
                    placeholder="Enter invoice notes..."
                    placeholderTextColor="#777"
                />
            </View>

            {/* Save Button */}
            <TouchableOpacity
                style={[styles.saveButton, isPending && { opacity: 0.6 }]}
                onPress={saveInvoice}
                disabled={isPending}
            >
                <Ionicons name="save-outline" size={22} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>
                    {isPending ? "Saving..." : "Save Invoice"}
                </Text>
            </TouchableOpacity>

            {/* Back Button */}
            <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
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
    sectionTitle: { color: "#FFFFFF", fontSize: 18, fontWeight: "700", marginBottom: 20 },
    label: { color: "#CCCCCC", fontSize: 14, fontWeight: "600", marginBottom: 8, marginTop: 10 },
    input: { height: 56, borderRadius: 14, borderWidth: 1, borderColor: "#333333", backgroundColor: "#181818", color: "#FFFFFF", paddingHorizontal: 16, fontSize: 16, marginBottom: 12 },
    saveButton: { backgroundColor: "#1565C0", height: 60, borderRadius: 16, flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 10, elevation: 5 },
    saveButtonText: { color: "#FFFFFF", fontSize: 18, fontWeight: "700", marginLeft: 10 },
    backButton: { backgroundColor: "#444444", height: 60, borderRadius: 16, flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 18, marginBottom: 40 },
    backButtonText: { color: "#FFFFFF", fontSize: 17, fontWeight: "700", marginLeft: 10 },
});