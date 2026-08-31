import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import {Ionicons, MaterialCommunityIcons,} from "@expo/vector-icons";

export default function ViewInventoryScreen({ route, navigation }) {

  const { item } = route.params;

  return (

    <SafeAreaView style={styles.container}>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}

        <View style={styles.header}>

          <TouchableOpacity
            onPress={() => navigation.goBack()}
          >
            <Ionicons
              name="arrow-back"
              size={28}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          <Text style={styles.title}>
            Product Details
          </Text>

          <View style={{ width: 28 }} />

        </View>

        {/* Product Card */}

        <View style={styles.card}>

    <View style={styles.cardHeader}>

    <Text style={styles.productName}>
        {item.batch?.product?.name || "Product"}
    </Text>

    <View
        style={[
            styles.statusBadge,
            { backgroundColor: "#1565C0" },
        ]}
    >
        <Text style={styles.statusText}>
            {item.batch?.status || "N/A"}
        </Text>
    </View>

</View>

</View>

<View style={styles.card}>

    <Text style={styles.sectionTitle}>
        Product Information
    </Text>

    <Text style={styles.label}>Category</Text>
    <Text style={styles.value}>{item.batch?.product?.category || "N/A"}</Text>

    <Text style={styles.label}>Manufacturer</Text>
    <Text style={styles.value}>{item.batch?.product?.manufacturer?.name || "N/A"}</Text>

    <Text style={styles.label}>NAPPI Code</Text>
    <Text style={styles.value}>{item.batch?.product?.nappiCode || "N/A"}</Text>

    <Text style={styles.label}>SKU</Text>
    <Text style={styles.value}>{item.batch?.product?.sku || "N/A"}</Text>

    <Text style={styles.label}>Warehouse</Text>
    <Text style={styles.value}>{item.location?.name || "N/A"}</Text>

    <Text style={styles.label}>Quantity</Text>
    <Text style={styles.value}>{item.quantity ?? 0}</Text>

    <Text style={styles.label}>Minimum Stock</Text>
    <Text style={styles.value}>{item.batch?.product?.minimumStock ?? 0}</Text>

    <Text style={styles.label}>Unit Price</Text>
    <Text style={styles.value}>R {item.batch?.landedCost ?? item.batch?.purchasePrice ?? 0}</Text>

    <Text style={styles.label}>Expiry Date</Text>
    <Text style={styles.value}>{item.batch?.expiryDate || "N/A"}</Text>

    <Text style={styles.label}>Description</Text>
    <Text style={styles.value}>{item.batch?.product?.description || "N/A"}</Text>

</View>

<View style={styles.buttonRow}>

  <TouchableOpacity style={styles.editButton}>

    <MaterialCommunityIcons
      name="pencil"
      size={22}
      color="#FFFFFF"
    />

    <Text style={styles.buttonText}>
      Edit
    </Text>

  </TouchableOpacity>

  <TouchableOpacity style={styles.deleteButton}>

    <MaterialCommunityIcons
      name="delete"
      size={22}
      color="#FFFFFF"
    />

    <Text style={styles.buttonText}>
      Delete
    </Text>

  </TouchableOpacity>

</View>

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

      

    </SafeAreaView>

  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#111111",
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    color: "#FFFFFF",
    fontSize: 24,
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

  cardHeader: {
    marginBottom: 18,
},

productName: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 14,
},

statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
},

  statusText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "700",
    marginBottom: 20,
  },

  label: {
    color: "#888888",
    fontSize: 13,
    textTransform: "uppercase",
    marginTop: 15,
  },

  value: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
    marginTop: 4,
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 40,
  },

  editButton: {
    width: "48%",
    height: 58,
    backgroundColor: "#1565C0",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
},

  deleteButton: {
    width: "48%",
    height: 58,
    backgroundColor: "#C62828",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
},

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 8,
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