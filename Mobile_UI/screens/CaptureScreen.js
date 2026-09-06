import React, { useState } from "react";
import { GS1Parser } from "@ihms/barcode";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from "react-native";

import {
  useCreateProduct,
  useListManufacturers,
} from "@dataconnect/generated/react";
import { CameraView, useCameraPermissions } from "expo-camera";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";

export default function CaptureScreen({ navigation }) {
  const { data: manufacturerData } = useListManufacturers();
  const { mutateAsync: createProduct } = useCreateProduct();

  const manufacturers = manufacturerData?.manufacturers ?? [];
  const [permission, requestPermission] = useCameraPermissions();

  const [showCamera, setShowCamera] = useState(false);
  const [facing] = useState("back");

  const [status, setStatus] = useState("Waiting");
  const [manufacturerId, setManufacturerId] = useState("");
  const [productName, setProductName] = useState("");
  const [sku, setSku] = useState("");
  const [gtin, setGtin] = useState("");
  const [batchNumber, setBatchNumber] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [manufacturerReference, setManufacturerReference] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [manufactureDate, setManufactureDate] = useState("");
  const [category, setCategory] = useState("");

  if (!permission) {
    return null;
  }

  const handleBarcodeScanned = ({ data, type }) => {
    setShowCamera(false);
    setStatus("Scanned");

    console.log("Barcode Type:", type);
    console.log("Barcode:", data);

    const parsed = GS1Parser.parse(data);

    console.log("Parsed:", parsed);

    setGtin(parsed.gtin ?? "");
    setBatchNumber(parsed.lot ?? "");
    setSerialNumber(parsed.serial ?? "");
    setManufacturerReference(parsed.manufacturerReference ?? "");
    setExpiryDate(parsed.expiry ?? "");
    setManufactureDate(parsed.manufactureDate ?? "");
  };

  const handleStartScan = async () => {
    const granted =
      permission?.granted || (await requestPermission()).granted;

    if (!granted) {
      setStatus("Camera permission denied");
      return;
    }

    setStatus("Scanning...");
    setShowCamera(true);
  };


  const handleSave = async () => {
    if (!productName || !sku || !manufacturerId) {
      setStatus("Product name, SKU and manufacturer are required");
      return;
    }

    try {
      await createProduct({
        name: productName,
        sku,
        manufacturerId,
        category: category || null,
        nappiCode: null,
        minimumStock: null,
      });

      setStatus("Product saved");
    } catch (error) {
      console.error(error);
      setStatus("Failed to save product");
    }
  };

  return (
<View style={styles.container}>
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Create Product</Text>

      <Text style={styles.subtitle}>
        Scan a medical barcode or enter the product details manually.
      </Text>

      <View style={styles.cameraCard}>
        <Text style={styles.cardHeading}>Camera Scanner</Text>

        <View style={styles.cameraPreview}>
          {!showCamera ? (
            <>
              <MaterialCommunityIcons
                name="camera-outline"
                size={70}
                color="#666"
              />

              <Text style={styles.cameraText}>
                Camera Preview
              </Text>

              <Text style={styles.cameraSubtext}>
                Camera feed will appear here
              </Text>
            </>
          ) : (
            <CameraView
              facing={facing}
              style={styles.camera}
              onBarcodeScanned={
                showCamera
                  ? handleBarcodeScanned
                  : undefined
              }
              barcodeScannerSettings={{
                barcodeTypes: [
                  "code128",
                  "datamatrix",
                  "qr",
                  "ean13",
                  "ean8",
                ],
              }}
            />
          )}
        </View>

        <TouchableOpacity
          style={styles.scanButton}
          onPress={handleStartScan}
        >
          <MaterialCommunityIcons
            name="barcode-scan"
            size={22}
            color="white"
          />

          <Text style={styles.scanButtonText}>
            Scan Product Barcode
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.resultCard}>
        <Text style={styles.cardHeading}>
          Product Information
        </Text>

        <Text style={styles.inputLabel}>Product Name</Text>
        <TextInput
          style={styles.input}
          value={productName}
          onChangeText={setProductName}
          placeholder="Product name"
          placeholderTextColor="#777"
        />

        <Text style={styles.inputLabel}>SKU</Text>
        <TextInput
          style={styles.input}
          value={sku}
          onChangeText={setSku}
          placeholder="SKU"
          placeholderTextColor="#777"
        />

        <Text style={styles.inputLabel}>GTIN</Text>
        <TextInput
          style={styles.input}
          value={gtin}
          onChangeText={setGtin}
          placeholder="GTIN"
          placeholderTextColor="#777"
        />

        <Text style={styles.inputLabel}>Batch Number</Text>
        <TextInput
          style={styles.input}
          value={batchNumber}
          onChangeText={setBatchNumber}
          placeholder="Batch Number"
          placeholderTextColor="#777"
        />

        <Text style={styles.inputLabel}>Serial Number</Text>
        <TextInput
          style={styles.input}
          value={serialNumber}
          onChangeText={setSerialNumber}
          placeholder="Serial Number"
          placeholderTextColor="#777"
        />

        <Text style={styles.inputLabel}>
          Manufacturer Reference
        </Text>
        <TextInput
          style={styles.input}
          value={manufacturerReference}
          onChangeText={setManufacturerReference}
          placeholder="Manufacturer Reference"
          placeholderTextColor="#777"
        />

        <Text style={styles.inputLabel}>Expiry Date</Text>
        <TextInput
          style={styles.input}
          value={expiryDate}
          onChangeText={setExpiryDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor="#777"
        />

        <Text style={styles.inputLabel}>Manufacture Date</Text>
        <TextInput
          style={styles.input}
          value={manufactureDate}
          onChangeText={setManufactureDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor="#777"
        />

        <Text style={styles.inputLabel}>Category</Text>
        <TextInput
          style={styles.input}
          value={category}
          onChangeText={setCategory}
          placeholder="Category"
          placeholderTextColor="#777"
        />
        <Text style={styles.inputLabel}>Manufacturer</Text>

        {manufacturers.map((manufacturer) => (
          <TouchableOpacity
            key={manufacturer.id}
            style={[
              styles.input,
              manufacturerId === manufacturer.id && {
                borderColor: "#D32F2F",
              },
            ]}
            onPress={() => setManufacturerId(manufacturer.id)}
          >
            <Text style={{ color: "#FFFFFF" }}>
              {manufacturer.name}
            </Text>
          </TouchableOpacity>
        ))}
        <Text
          style={{
            color: "#AAAAAA",
            marginTop: 16,
            textAlign: "center",
          }}
        >
          Status: {status}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.saveButton}
        onPress={handleSave}
      >
        <MaterialCommunityIcons
          name="content-save"
          size={22}
          color="white"
        />

        <Text style={styles.saveText}>
          Save Product
        </Text>
      </TouchableOpacity>
    </ScrollView>
      <BottomNavigation
        navigation={navigation}
        currentScreen="Capture"
      />
</View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111111",
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 6,
  },

  subtitle: {
    color: "#AAAAAA",
    fontSize: 15,
    marginBottom: 25,
  },

  cameraCard: {
    backgroundColor: "#262626",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#333",
  },

  cardHeading: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 15,
  },

  cameraPreview: {
    height: 220,
    borderRadius: 18,
    backgroundColor: "#1A1A1A",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
    overflow: "hidden",
  },

  cameraText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 12,
  },

  cameraSubtext: {
    color: "#888",
    marginTop: 6,
  },

  camera: {
    flex: 1,
    width: "100%",
  },

  scanButton: {
    backgroundColor: "#D32F2F",
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  scanButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 10,
  },

  resultCard: {
    marginTop: 30,
    backgroundColor: "#262626",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#333",
  },

  inputLabel: {
    color: "white",
    marginTop: 14,
    marginBottom: 8,
    fontWeight: "600",
  },

  input: {
    backgroundColor: "#1A1A1A",
    color: "white",
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 55,
    borderWidth: 1,
    borderColor: "#333",
  },

  saveButton: {
    marginTop: 30,
    backgroundColor: "#D32F2F",
    height: 58,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    marginBottom: 25,
  },

  content: {
    padding: 20,
    paddingBottom: 100,
  },

  saveText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 10,
  },
});