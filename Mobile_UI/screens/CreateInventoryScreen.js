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

export default function CreateInventoryScreen({ navigation })  {

const [productName, setProductName] = useState("");
const [category, setCategory] = useState("");
const [manufacturer, setManufacturer] = useState("");

const [nappiCode, setNappiCode] = useState("");
const [sku, setSku] = useState("");

const [warehouse, setWarehouse] = useState("");

const [quantity, setQuantity] = useState("");
const [minimumStock, setMinimumStock] = useState("");

const [unitPrice, setUnitPrice] = useState("");

const [expiryDate, setExpiryDate] = useState("");

const [description, setDescription] = useState("");

const saveProduct = () => {

    if (
        productName === "" ||
        category === "" ||
        quantity === ""
    ) {

        Alert.alert(
            "Missing Information",
            "Please complete all required fields."
        );

        return;
    }

    Alert.alert(
        "Success",
        "Inventory item has been created."
    );

    navigation.goBack();
};

return (

<ScrollView
style={styles.container}
showsVerticalScrollIndicator={false}
>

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
New Inventory Item
</Text>

<View style={{ width: 26 }} />

</View>

<View style={styles.card}>

<Text style={styles.sectionTitle}>
Product Information
</Text>

<Text style={styles.label}>
Product Name *
</Text>

<TextInput
style={styles.input}
value={productName}
onChangeText={setProductName}
placeholder="e.g. Cardiac Stent"
placeholderTextColor="#777"
/>

<Text style={styles.label}>
Category *
</Text>

<TextInput
style={styles.input}
value={category}
onChangeText={setCategory}
placeholder="Surgical Equipment"
placeholderTextColor="#777"
/>

<Text style={styles.label}>
Manufacturer
</Text>

<TextInput
style={styles.input}
value={manufacturer}
onChangeText={setManufacturer}
placeholder="Medtronic"
placeholderTextColor="#777"
/>

<Text style={styles.label}>
NAPPI Code
</Text>

<TextInput
style={styles.input}
value={nappiCode}
onChangeText={setNappiCode}
placeholder="1234567890123"
placeholderTextColor="#777"
/>

<Text style={styles.label}>
SKU
</Text>

<TextInput
style={styles.input}
value={sku}
onChangeText={setSku}
placeholder="INV-00001"
placeholderTextColor="#777"
/>

</View>



<View style={styles.card}>

    <Text style={styles.sectionTitle}>
        Warehouse Information
    </Text>

    <Text style={styles.label}>
        Warehouse
    </Text>

    <TextInput
        style={styles.input}
        value={warehouse}
        onChangeText={setWarehouse}
        placeholder="Johannesburg Warehouse"
        placeholderTextColor="#777"
    />

</View>

<View style={styles.card}>

  <Text style={styles.sectionTitle}>
    Stock Information
  </Text>

  <Text style={styles.label}>
    Quantity *
  </Text>

  <TextInput
    style={styles.input}
    value={quantity}
    onChangeText={setQuantity}
    placeholder="250"
    placeholderTextColor="#777"
    keyboardType="numeric"
  />

  <Text style={styles.label}>
    Minimum Stock
  </Text>

  <TextInput
    style={styles.input}
    value={minimumStock}
    onChangeText={setMinimumStock}
    placeholder="20"
    placeholderTextColor="#777"
    keyboardType="numeric"
  />

  <Text style={styles.label}>
    Unit Price (R)
  </Text>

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

  <Text style={styles.sectionTitle}>
    Additional Information
  </Text>

  <Text style={styles.label}>
    Expiry Date
  </Text>

  <TextInput
    style={styles.input}
    value={expiryDate}
    onChangeText={setExpiryDate}
    placeholder="31 Dec 2027"
    placeholderTextColor="#777"
  />

  <Text style={styles.label}>
    Description
  </Text>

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
  style={styles.saveButton}
  onPress={saveProduct}
>

  <Ionicons
    name="save-outline"
    size={22}
    color="#FFFFFF"
  />

  <Text style={styles.saveButtonText}>
    Save Inventory Item
  </Text>

</TouchableOpacity>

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
    Back to Inventory
  </Text>

</TouchableOpacity>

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

  saveButton: {
    backgroundColor: "#D32F2F",
    height: 60,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 40,
    elevation: 5,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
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