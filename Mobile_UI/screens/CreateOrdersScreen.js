import React, { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    Modal,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { getAuth } from "firebase/auth";

import {
    useCreateOrder,
    useListHospitals,
} from "@dataconnect/generated/react";

export default function CreateOrdersScreen({ navigation }) {

    const auth = getAuth();
    const user = auth.currentUser;
    const [hospitalId, setHospitalId] = useState("");
    const [hospitalName, setHospitalName] = useState("");
    const [orderNumber, setOrderNumber] = useState("");
    const [subtotal, setSubtotal] = useState("");
    const [tax, setTax] = useState("");
    const [total, setTotal] = useState("");
    const [deliveryDate, setDeliveryDate] = useState("");

    const [hospitalDropdownVisible, setHospitalDropdownVisible] = useState(false);

    
    const {
        data: hospitalData,
        isLoading: isLoadingHospitals,
        error: hospitalError,
    } = useListHospitals();

    // Create Order mutation
    const {
        mutateAsync: createOrder,
        isPending: isCreateOrderPending,
    } = useCreateOrder();

    const hospitals = hospitalData?.hospitals || [];

    const saveOrder = async () => {

        console.log("SAVE ORDER PRESSED");

        try {

            if (!hospitalId) {
                Alert.alert(
                    "Missing Information",
                    "Please select a hospital."
                );
                return;
            }

            if (!orderNumber.trim()) {
                Alert.alert(
                    "Missing Information",
                    "Please enter an order number."
                );
                return;
            }

            if (!subtotal.trim() || !tax.trim() || !total.trim()) {
                Alert.alert(
                    "Missing Information",
                    "Please enter the order totals."
                );
                return;
            }

            if (!user) {
                Alert.alert("Error", "You must be logged in to create an order.");
                return;
            }

            const createdById = user.uid;;

            console.log("Creating order...");
            console.log("Hospital ID:", hospitalId);
            console.log("Order Number:", orderNumber);
            console.log("Created By:", createdById);

            const result = await createOrder({
                hospitalId: hospitalId,
                createdById: createdById,
                orderNumber: orderNumber.trim(),
                subtotal: Number(subtotal),
                tax: Number(tax),
                total: Number(total),
            });

            console.log("ORDER CREATED:", result);

            Alert.alert(
                "Success",
                "Order has been created successfully."
            );

            navigation.goBack();

        } catch (error) {

            console.error("CREATE ORDER ERROR:", error);

            Alert.alert(
                "Error",
                error?.message || "Failed to save order."
            );
        }
    };

    const selectHospital = (hospital) => {
        setHospitalId(hospital.id);
        setHospitalName(hospital.name);
        setHospitalDropdownVisible(false);
    };

    return (
        <ScrollView
            style={styles.container}
            showsVerticalScrollIndicator={false}
        >

            {/* Header */}

            <View style={styles.header}>

                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons
                        name="arrow-back"
                        size={26}
                        color="#FFFFFF"
                    />
                </TouchableOpacity>

                <Text style={styles.title}>
                    New Order
                </Text>

                <View style={{ width: 26 }} />

            </View>


            {/* Customer Information */}

            <View style={styles.card}>

                <Text style={styles.sectionTitle}>
                    Customer Information
                </Text>


                {/* Hospital */}

                <Text style={styles.label}>
                    Hospital *
                </Text>

                <TouchableOpacity
                    style={styles.input}
                    onPress={() => setHospitalDropdownVisible(true)}
                >

                    <Text
                        style={{
                            color: hospitalName ? "#FFFFFF" : "#777",
                            fontSize: 16,
                        }}
                    >
                        {hospitalName || "Select hospital"}
                    </Text>

                    <Ionicons
                        name="chevron-down"
                        size={20}
                        color="#FFFFFF"
                    />

                </TouchableOpacity>


                {/* Hospital Dropdown */}

                <Modal
                    visible={hospitalDropdownVisible}
                    transparent
                    animationType="fade"
                    onRequestClose={() =>
                        setHospitalDropdownVisible(false)
                    }
                >

                    <TouchableOpacity
                        activeOpacity={1}
                        style={{
                            flex: 1,
                            backgroundColor: "rgba(0,0,0,0.7)",
                            justifyContent: "center",
                            padding: 20,
                        }}
                        onPress={() =>
                            setHospitalDropdownVisible(false)
                        }
                    >

                        <TouchableOpacity
                            activeOpacity={1}
                            style={{
                                backgroundColor: "#1E1E1E",
                                borderRadius: 18,
                                padding: 20,
                                maxHeight: "70%",
                            }}
                        >

                            <Text style={styles.sectionTitle}>
                                Select Hospital
                            </Text>

                            {isLoadingHospitals && (
                                <Text style={styles.label}>
                                    Loading hospitals...
                                </Text>
                            )}

                            {hospitalError && (
                                <Text style={styles.label}>
                                    Failed to load hospitals.
                                </Text>
                            )}

                            {!isLoadingHospitals &&
                                !hospitalError &&
                                hospitals.length === 0 && (
                                    <Text style={styles.label}>
                                        No hospitals found.
                                    </Text>
                                )}

                            {!isLoadingHospitals &&
                                hospitals.map((hospital) => (

                                    <TouchableOpacity
                                        key={hospital.id}
                                        style={{
                                            paddingVertical: 16,
                                            borderBottomWidth: 1,
                                            borderBottomColor: "#333333",
                                        }}
                                        onPress={() =>
                                            selectHospital(hospital)
                                        }
                                    >

                                        <Text
                                            style={{
                                                color: "#FFFFFF",
                                                fontSize: 16,
                                                fontWeight: "600",
                                            }}
                                        >
                                            {hospital.name}
                                        </Text>

                                        <Text
                                            style={{
                                                color: "#999999",
                                                marginTop: 4,
                                            }}
                                        >
                                            {hospital.customerCode}
                                        </Text>

                                    </TouchableOpacity>

                                ))}

                        </TouchableOpacity>

                    </TouchableOpacity>

                </Modal>


                {/* Order Number */}

                <Text style={styles.label}>
                    Order Number *
                </Text>

                <TextInput
                    style={styles.input}
                    placeholder="ORD-2026-001"
                    placeholderTextColor="#777"
                    value={orderNumber}
                    onChangeText={setOrderNumber}
                />


                {/* Delivery Date */}

                <Text style={styles.label}>
                    Delivery Date
                </Text>

                <TextInput
                    style={styles.input}
                    placeholder="DD/MM/YYYY"
                    placeholderTextColor="#777"
                    value={deliveryDate}
                    onChangeText={setDeliveryDate}
                />

            </View>


            {/* Order Summary */}

            <View style={styles.card}>

                <Text style={styles.sectionTitle}>
                    Order Summary
                </Text>


                {/* Subtotal */}

                <Text style={styles.label}>
                    Subtotal (R)
                </Text>

                <TextInput
                    style={styles.input}
                    keyboardType="decimal-pad"
                    placeholder="250000"
                    placeholderTextColor="#777"
                    value={subtotal}
                    onChangeText={setSubtotal}
                />


                {/* VAT */}

                <Text style={styles.label}>
                    VAT (R)
                </Text>

                <TextInput
                    style={styles.input}
                    keyboardType="decimal-pad"
                    placeholder="37500"
                    placeholderTextColor="#777"
                    value={tax}
                    onChangeText={setTax}
                />


                {/* Total */}

                <Text style={styles.label}>
                    Total (R)
                </Text>

                <TextInput
                    style={styles.input}
                    keyboardType="decimal-pad"
                    placeholder="287500"
                    placeholderTextColor="#777"
                    value={total}
                    onChangeText={setTotal}
                />

            </View>


            {/* Save */}

            <TouchableOpacity
                style={[
                    styles.saveButton,
                    isCreateOrderPending && { opacity: 0.6 },
                ]}
                onPress={saveOrder}
                disabled={isCreateOrderPending}
            >

                <Ionicons
                    name="save-outline"
                    size={22}
                    color="#FFFFFF"
                />

                <Text style={styles.saveButtonText}>
                    {isCreateOrderPending
                        ? "Saving..."
                        : "Save Order"}
                </Text>

            </TouchableOpacity>


            {/* Back */}

            <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
            >

                <Ionicons
                    name="arrow-back-outline"
                    size={22}
                    color="#FFFFFF"
                />

                <Text style={styles.backButtonText}>
                    Back to Orders
                </Text>

            </TouchableOpacity>

            <View style={{ height: 40 }} />

        </ScrollView>
    );
}