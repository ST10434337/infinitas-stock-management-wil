import React, { useState } from "react";
import GS1Parser from "../src/services/GS1Parser";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";

export default function CaptureScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [showCamera, setShowCamera] = useState(false);
  const [facing] = useState("back");
  const [barcode, setBarcode] = useState("");
  const [status, setStatus] = useState("Waiting");

  if (!permission) {
    return null;
  }

  const handleBarcodeScanned = ({ data, type }) => {
    setBarcode(data);
    setStatus("Scanned");
    setShowCamera(false);
    console.log("Barcode Type:", type);
    console.log("Barcode:", data);
    const parsed = GS1Parser.parse(data);
    console.log("Parsed:", parsed);
  };

  const handleStartScan = async () => {
    const granted = permission?.granted || (await requestPermission()).granted;
    if (!granted) {
      setStatus("Camera permission denied");
      return;
    }
    setShowCamera(true);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <Text style={styles.title}>Capture</Text>
      <Text style={styles.subtitle}>
        Scan or enter a barcode to search inventory
      </Text>

      {/* Camera Card */}
      <View style={styles.cameraCard}>
        <Text style={styles.cardHeading}>Camera Scanner</Text>
        <View style={styles.cameraPreview}>
          {!showCamera ? (
            <>
              <MaterialCommunityIcons name="camera-outline" size={70} color="#666" />
              <Text style={styles.cameraText}>Camera Preview</Text>
              <Text style={styles.cameraSubtext}>Camera feed will appear here</Text>
            </>
          ) : (
            <CameraView
              facing={facing}
              style={styles.camera}
              onBarcodeScanned={showCamera ? handleBarcodeScanned : undefined}
              barcodeScannerSettings={{
                barcodeTypes: ["code128", "datamatrix", "qr", "ean13", "ean8"],
              }}
            />
          )}
        </View>

        <TouchableOpacity style={styles.scanButton} onPress={handleStartScan}>
          <MaterialCommunityIcons name="barcode-scan" size={22} color="white" />
          <Text style={styles.scanButtonText}>Start Camera Scan</Text>
        </TouchableOpacity>
      </View>

      {/* Divider */}
      <View style={styles.dividerContainer}>
        <View style={styles.line} />
        <Text style={styles.orText}>OR</Text>
        <View style={styles.line} />
      </View>

      {/* Manual Search */}
      <Text style={styles.inputLabel}>Barcode Number</Text>
      <TextInput
        placeholder="Enter barcode..."
        placeholderTextColor="#777"
        style={styles.input}
      />

      <TouchableOpacity style={styles.searchButton}>
        <MaterialCommunityIcons name="magnify" size={22} color="white" />
        <Text style={styles.searchText}>Search Barcode</Text>
      </TouchableOpacity>

      {/* Results */}
      <View style={styles.resultCard}>
        <Text style={styles.cardHeading}>Scan Result</Text>

        <View style={styles.resultRow}>
          <MaterialCommunityIcons name="package-variant" size={22} color="#D32F2F" />
          <Text style={styles.resultLabel}>Product</Text>
          <Text style={styles.resultValue}>  {barcode ? "Lookup pending..." : "Waiting for scan"}</Text>
        </View>

        <View style={styles.resultRow}>
          <MaterialCommunityIcons name="barcode" size={22} color="#D32F2F" />
          <Text style={styles.resultLabel}>Barcode</Text>
          <Text style={styles.resultValue}>{barcode || "----------"}</Text>
        </View>

        <View style={styles.resultRow}>
          <MaterialCommunityIcons name="warehouse" size={22} color="#D32F2F" />
          <Text style={styles.resultLabel}>Warehouse</Text>
          <Text style={styles.resultValue}>----------</Text>
        </View>

        <View style={styles.resultRow}>
          <MaterialCommunityIcons name="counter" size={22} color="#D32F2F" />
          <Text style={styles.resultLabel}>Quantity</Text>
          <Text style={styles.resultValue}>----------</Text>
        </View>

        <View style={styles.resultRow}>
          <MaterialCommunityIcons name="check-circle" size={22} color="#4CAF50" />
          <Text style={styles.resultLabel}>Status</Text>
          <Text style={styles.resultValue}>{status}</Text>
        </View>
      </View>

      {/* Save */}
      <TouchableOpacity
        disabled={!barcode}
        style={[styles.saveButton, !barcode && { opacity: 0.5 }]}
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

      <BottomNavigation navigation={navigation} currentScreen="Capture" />
    </ScrollView>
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
    overflow: "hidden", // Ensures camera view doesn't bleed out of borderRadius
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
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 30,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#333",
  },
  orText: {
    color: "#777",
    marginHorizontal: 15,
    fontWeight: "600",
  },
  inputLabel: {
    color: "white",
    marginBottom: 8,
    fontWeight: "600",
  },
  input: {
    backgroundColor: "#262626",
    color: "white",
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 55,
    borderWidth: 1,
    borderColor: "#333",
  },
  searchButton: {
    marginTop: 18,
    backgroundColor: "#444444",
    borderRadius: 14,
    height: 55,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  searchText: {
    color: "white",
    fontWeight: "600",
    marginLeft: 10,
    fontSize: 16,
  },
  resultCard: {
    marginTop: 30,
    backgroundColor: "#262626",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#333",
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
  },
  resultLabel: {
    color: "#CCCCCC",
    width: 90,
    marginLeft: 12,
    fontWeight: "600",
  },
  resultValue: {
    color: "white",
    flex: 1,
    textAlign: "right",
    fontWeight: "500",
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
  saveText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 10,
  },
  camera: {
    flex: 1,
    width: "100%",
  },
});
