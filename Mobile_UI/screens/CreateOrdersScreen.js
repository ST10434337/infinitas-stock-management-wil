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
    useCreateOrder,
    useUpdateOrderStatus,
    useUpdateOrder,
} from "@dataconnect/generated/react";

export default function CreateOrdersScreen({ navigation }) {
  const [hospital, setHospital] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [salesRep, setSalesRep] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [status, setStatus] = useState("");
  const [warehouse, setWarehouse] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [items, setItems] = useState("");
  const [total, setTotal] = useState("");
  const [notes, setNotes] = useState("");

   const { mutateAsync: createOrder, isPending: isCreateOrderPending } = useCreateOrder();
   const { mutateAsync: updateOrderStatus, isPending: isUpdateOrderStatus } = useUpdateOrderStatus();
   const { mutateAsync: updateOrder, isPending: isUpdateOrder } = useUpdateOrder();

   const isPending = isCreateOrderPending || isUpdateOrderStatus || isUpdateOrder;

  const saveOrder = () => {
    if (
      hospital === "" ||
      orderNumber === "" ||
      status === ""
    ) {
      Alert.alert(
        "Missing Information",
        "Please complete all required fields."
      );
      return;
    }

    Alert.alert(
      "Success",
      "Order has been created successfully."
    );

    navigation.goBack();
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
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

        <Text style={styles.label}>
          Hospital *
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Groote Schuur Hospital"
          placeholderTextColor="#777"
          value={hospital}
          onChangeText={setHospital}
        />

        <Text style={styles.label}>
          Contact Person
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Sarah Johnson"
          placeholderTextColor="#777"
          value={contactPerson}
          onChangeText={setContactPerson}
        />

        <Text style={styles.label}>
          Sales Representative
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Michael Chen"
          placeholderTextColor="#777"
          value={salesRep}
          onChangeText={setSalesRep}
        />
      </View>

      {/* Order Information */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Order Information
        </Text>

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

        <Text style={styles.label}>
          Status *
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Pending"
          placeholderTextColor="#777"
          value={status}
          onChangeText={setStatus}
        />

        <Text style={styles.label}>
          Warehouse
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Johannesburg Warehouse"
          placeholderTextColor="#777"
          value={warehouse}
          onChangeText={setWarehouse}
        />

        <Text style={styles.label}>
          Delivery Date
        </Text>

        <TextInput
          style={styles.input}
          placeholder="30 Jun 2026"
          placeholderTextColor="#777"
          value={deliveryDate}
          onChangeText={setDeliveryDate}
        />
      </View>

      {/* Items */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Order Summary
        </Text>

        <Text style={styles.label}>
          Number of Items
        </Text>

        <TextInput
          style={styles.input}
          keyboardType="numeric"
          placeholder="15"
          placeholderTextColor="#777"
          value={items}
          onChangeText={setItems}
        />

        <Text style={styles.label}>
          Total Amount (R)
        </Text>

        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          placeholder="250000"
          placeholderTextColor="#777"
          value={total}
          onChangeText={setTotal}
        />
      </View>

      {/* Notes */}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Additional Notes
        </Text>

        <TextInput
          style={[styles.input, { height: 120 }]}
          multiline
          textAlignVertical="top"
          placeholder="Enter additional notes..."
          placeholderTextColor="#777"
          value={notes}
          onChangeText={setNotes}
        />
      </View>

      {/* Save */}

      <TouchableOpacity
        style={styles.saveButton}
        onPress={saveOrder}
      >
        <Ionicons
          name="save-outline"
          size={22}
          color="#FFFFFF"
        />

        <Text style={styles.saveButtonText}>
          Save Order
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111111",
    padding: 20,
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
    marginTop: 10,
    marginBottom: 8,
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

  saveButton: {
    backgroundColor: "#D32F2F",
    height: 60,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    elevation: 5,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 10,
  },

  backButton: {
    backgroundColor: "#1565C0",
    height: 56,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 18,
    marginBottom: 30,
  },

  backButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    marginLeft: 10,
  },
});