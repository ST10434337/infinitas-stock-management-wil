import React, { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Alert,
  AppState,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import DateTimePicker from "@react-native-community/datetimepicker";
import { randomUUID } from "expo-crypto";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { QueryFetchPolicy } from "firebase/data-connect";
import { isValidGTIN, normalizeGTIN } from "@ihms/barcode";
import { findCaptureDuplicates } from "@dataconnect/generated";
import {
  useCreateCapturedInventoryReceipt,
  useListInventoryLocations,
  useListManufacturers,
  useListSuppliers,
  useRecordCaptureScan,
} from "@dataconnect/generated/react";
import BottomNavigation from "../components/BottomNavigation";
import {
  EMPTY_CAPTURE_FORM,
  acceptedReadingIds,
  buildReceiptVariables,
  describeDuplicates,
  describeSaveError,
  findCaptureProblem,
  fromDateOnly,
  gtinLookupValues,
  isLabelComplete,
  newScanSession,
  progressMessage,
  readBarcode,
  restartCameraRun,
  scanRecordVariables,
  toDateOnly,
  updateReading,
} from "../src/services/captureService";

// Camera permissions, callbacks and format names use the Expo Camera API (Expo, n.d.)a.
// The label barcodes are GS1-128 (Code 128); DataMatrix, QR and plain EAN barcodes are read too
const BARCODE_TYPES = ["code128", "datamatrix", "qr", "ean13", "ean8"];

// The server's answer when a reading's id is already used by a different record, so that reading needs a new id
const ID_CLASH = "This scan id belongs to a different barcode record.";

// Icon components use the Expo vector-icons integration (Expo, n.d.)c.
// Saved with each scan record so a reading can be traced to the kind of phone that took it
const DEVICE_NAME = `${Platform.OS} ${Platform.Version}`;

// Screen-reader announcements use AccessibilityInfo (React Native, n.d.)a.
// Reads the text aloud on iOS and Android screen readers
function announce(text) {
  AccessibilityInfo.announceForAccessibility(text);
}

// A field that opens a pop-up list of options, like Create Inventory's, with an optional search box for long lists
function SelectField({ label, placeholder, options, value, onChange, searchLabel, emptyText, disabled }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selected = options.find((option) => option.value === value);
  const term = search.trim().toLowerCase();
  const shown = term ? options.filter((option) => option.label.toLowerCase().includes(term)) : options;

  const close = () => {
    setOpen(false);
    setSearch("");
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.input, styles.selectButton]}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => setOpen(true)}
      >
        <Text style={selected ? styles.selectText : styles.placeholderText}>
          {selected ? selected.label : placeholder}
        </Text>
        <MaterialCommunityIcons name="chevron-down" size={22} color="#FFFFFF" />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        {/* Tapping outside the list closes it without changing the field */}
        <TouchableOpacity activeOpacity={1} style={styles.modalOverlay} onPress={close}>
          {/* Catches taps on the list itself so they don't close it */}
          <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
            <Text style={styles.cardHeading}>{label}</Text>
            {searchLabel ? (
              <TextInput
                style={[styles.input, styles.searchInput]}
                value={search}
                onChangeText={setSearch}
                placeholder="Search..."
                placeholderTextColor="#777"
                accessibilityLabel={searchLabel}
              />
            ) : null}
            <ScrollView style={{ maxHeight: 300 }} keyboardShouldPersistTaps="handled">
              {shown.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={styles.dropdownOption}
                  accessibilityRole="button"
                  accessibilityState={{ selected: option.value === value }}
                  // Picking an option fills the field and closes the list
                  onPress={() => {
                    onChange(option.value);
                    close();
                  }}
                >
                  <Text style={styles.selectText}>{option.label}</Text>
                </TouchableOpacity>
              ))}
              {shown.length === 0 ? <Text style={styles.helpText}>{emptyText}</Text> : null}
            </ScrollView>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

// Native date-picker properties and events follow the component documentation (React Native Community, n.d.).
// A date shown as YYYY-MM-DD that opens the native date picker, with a button to empty it
function DateField({ label, value, open, onOpen, onClose, onChange, maximumDate, disabled }) {
  return (
    <>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.dateRow}>
        <TouchableOpacity
          style={[styles.input, styles.selectButton, styles.dateButton]}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityHint="Opens a date picker"
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={onOpen}
        >
          <Text style={value ? styles.selectText : styles.placeholderText}>{value || "Not set"}</Text>
          <MaterialCommunityIcons name="calendar" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        {value ? (
          <TouchableOpacity
            style={styles.clearDateButton}
            accessibilityRole="button"
            accessibilityLabel={`Clear ${label}`}
            disabled={disabled}
            onPress={() => onChange("")}
          >
            <Text style={styles.clearDateText}>Clear</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Android shows this as a dialog and iOS as a calendar under the field; either closes once a day is picked */}
      {open ? (
        <DateTimePicker
          value={value ? fromDateOnly(value) : new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "default"}
          themeVariant="dark"
          maximumDate={maximumDate}
          onValueChange={(event, date) => {
            onClose();
            onChange(toDateOnly(date));
          }}
          onDismiss={onClose}
        />
      ) : null}
      {/* iOS's inline calendar has no cancel button of its own */}
      {open && Platform.OS === "ios" ? (
        <TouchableOpacity style={styles.retryButton} accessibilityRole="button" accessibilityLabel={`Close ${label} picker`} onPress={onClose}>
          <Text style={styles.retryText}>Close</Text>
        </TouchableOpacity>
      ) : null}
    </>
  );
}

export default function CaptureScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();

  // Generated query and mutation hooks follow the Firebase SDK integration (Firebase, n.d.).
  const { data: manufacturerData } = useListManufacturers();
  const { data: supplierData } = useListSuppliers();
  const { data: locationData } = useListInventoryLocations();
  const { mutateAsync: recordCaptureScan } = useRecordCaptureScan();
  const { mutateAsync: createReceipt } = useCreateCapturedInventoryReceipt();

  // Mutable refs retain values across renders without waiting for a state update (React, n.d.).
  // The form and scan session are also kept in refs, because camera frames can arrive before React re-renders
  const [form, setForm] = useState(EMPTY_CAPTURE_FORM);
  const formRef = useRef(EMPTY_CAPTURE_FORM);
  // Session and reading UUIDs use Expo Crypto randomUUID (Expo, n.d.)b.
  // Each item's session has its own id, which groups that item's barcode history and changes on Clear Form and after a save
  const [session, setSession] = useState(() => newScanSession(randomUUID()));
  const sessionRef = useRef(session);
  const [scanning, setScanning] = useState(false);
  const scanningRef = useRef(false);
  const focusedRef = useRef(true);
  const savingRef = useRef(false);
  // Camera payloads already written to the development log in this camera run
  const loggedReadingsRef = useRef(new Set());

  const [scanFeedback, setScanFeedback] = useState(null);
  const [permissionMessage, setPermissionMessage] = useState(null);
  const [gtinCheck, setGtinCheck] = useState({ status: "idle" });
  // Pressing Retry duplicate check bumps this, which is the only way a failed check runs again for the same GTIN
  const [gtinCheckAttempt, setGtinCheckAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [openDate, setOpenDate] = useState(null);

  const changeForm = (next) => {
    formRef.current = next;
    setForm(next);
  };
  const changeSession = (next) => {
    sessionRef.current = next;
    setSession(next);
  };
  const changeScanning = (next) => {
    scanningRef.current = next;
    setScanning(next);
  };

  const updateField = (field, value) => {
    setSaveMessage(null);
    changeForm({ ...formRef.current, [field]: value });
  };

  // Focus/blur subscriptions use navigation events (React Navigation, n.d.).
  // Background subscriptions use AppState (React Native, n.d.)b.
  // The camera is released when the screen loses focus or the app goes into the background, and stays off on return
  useEffect(() => {
    const removeBlur = navigation?.addListener?.("blur", () => {
      focusedRef.current = false;
      changeScanning(false);
      setOpenDate(null);
    });
    const removeFocus = navigation?.addListener?.("focus", () => {
      focusedRef.current = true;
    });
    const appState = AppState.addEventListener("change", (state) => {
      if (state !== "active") changeScanning(false);
    });
    return () => {
      removeBlur?.();
      removeFocus?.();
      appState.remove();
    };
  }, [navigation]);

  // Fresh from the server, as the client cache could miss a product added since the last lookup
  const checkDuplicates = async (variables) => {
    const { data } = await findCaptureDuplicates(variables, { fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
    return describeDuplicates(data);
  };

  // Looks the GTIN up as soon as the form holds a valid one, so an existing product is shown before anything is typed
  const gtinKey = isValidGTIN(form.gtin.trim()) ? normalizeGTIN(form.gtin.trim()) : "";
  useEffect(() => {
    if (!gtinKey) {
      setGtinCheck({ status: "idle" });
      return undefined;
    }
    let current = true;
    setGtinCheck({ status: "checking" });
    checkDuplicates({ gtins: gtinLookupValues(gtinKey), skus: [], serialNumbers: [] })
      .then((found) => {
        if (current) setGtinCheck(found.gtin ? { status: "found", message: found.gtin } : { status: "clear" });
      })
      .catch((err) => {
        // Shown on the form, so it is only a warning here; the camera and form carry on
        console.warn("Inventory duplicate check failed:", err);
        if (current) setGtinCheck({ status: "unavailable" });
      });
    return () => {
      current = false;
    };
  }, [gtinKey, gtinCheckAttempt]);

  // Adds a reading to the barcode history; a retry sends the same id, which the server only accepts for the user's own identical row
  const recordReading = async (reading) => {
    const sessionId = sessionRef.current.id;
    try {
      const result = await recordCaptureScan(scanRecordVariables(reading, sessionId, DEVICE_NAME));
      if (!result?.barcodeScan_upsert) throw new Error("The barcode history row wasn't returned.");
      if (sessionId === sessionRef.current.id) changeSession(updateReading(sessionRef.current, reading.key, { status: "recorded" }));
    } catch (err) {
      console.error("Failed to record barcode history:", err);
      if (sessionId !== sessionRef.current.id) return;
      // Another record already has this id, so this reading was never saved and its retry needs a new id
      const clash = String(err?.message ?? "").includes(ID_CLASH);
      changeSession(updateReading(sessionRef.current, reading.key, clash ? { status: "failed", id: randomUUID() } : { status: "failed" }));
    }
  };

  const retryBarcodeHistory = () => {
    setSaveMessage(null);
    const failed = sessionRef.current.readings.filter((reading) => reading.status === "failed");
    failed.forEach((reading) => {
      changeSession(updateReading(sessionRef.current, reading.key, { status: "recording" }));
      recordReading(reading);
    });
  };

  const retryDuplicateCheck = () => {
    setSaveMessage(null);
    setGtinCheckAttempt((attempt) => attempt + 1);
  };

  const handleBarcodeScanned = (callback) => {
    // Frames still arriving after Stop, leaving the screen or the app going into the background change nothing
    if (!scanningRef.current) return;

    const result = readBarcode(
      formRef.current,
      sessionRef.current,
      { data: callback.data, raw: callback.raw, symbology: callback.type },
      { now: Date.now(), createId: randomUUID }
    );

    // Development builds log each distinct camera payload once per camera run, with its outcome, before repeats are dropped
    if (__DEV__) {
      const payload = JSON.stringify({ type: callback.type, data: callback.data, raw: callback.raw });
      if (!loggedReadingsRef.current.has(payload)) {
        loggedReadingsRef.current.add(payload);
        console.log("Capture barcode reading:", payload, "->", result.kind);
      }
    }

    // A payload seen for the first time goes into the barcode history, whether or not it can be used
    if (result.session) changeSession(result.session);
    if (result.record) recordReading(result.record);
    if (result.kind === "repeat") return;

    // A barcode already captured gets its own line, so the last capture or problem message stays in view
    if (result.kind === "duplicate") {
      setScanFeedback((shown) => ({ ...(shown ?? { progress: progressMessage(formRef.current) }), notice: result.message }));
      announce(result.message);
      return;
    }

    if (result.form) changeForm(result.form);
    const progress = progressMessage(formRef.current);
    setScanFeedback({ message: result.message, progress, problem: result.kind !== "accepted", notice: null });
    announce(`${result.message} ${progress}`);

    if (result.kind === "accepted") {
      // The camera closes by itself once the label's GTIN, batch, expiry and serial are all in
      if (isLabelComplete(formRef.current)) changeScanning(false);
    }
  };

  const toggleScanning = async () => {
    if (scanningRef.current) {
      changeScanning(false);
      return;
    }
    setSaveMessage(null);
    const granted = permission?.granted || (await requestPermission())?.granted;
    if (!granted) {
      setPermissionMessage("Camera access is needed to scan. You can still type the details in.");
      return;
    }
    // The user may have left the screen while the permission question was showing
    if (!focusedRef.current) return;
    setPermissionMessage(null);
    loggedReadingsRef.current = new Set();
    changeSession(restartCameraRun(sessionRef.current));
    changeScanning(true);
  };

  // Back to an empty item; records already saved in the database, including scan records, are left alone
  const resetItem = () => {
    changeScanning(false);
    changeForm(EMPTY_CAPTURE_FORM);
    changeSession(newScanSession(randomUUID()));
    setScanFeedback(null);
    setPermissionMessage(null);
    setOpenDate(null);
  };

  const hasItemData =
    JSON.stringify(form) !== JSON.stringify(EMPTY_CAPTURE_FORM) || session.readings.length > 0 || scanFeedback !== null;

  // An empty form is reset straight away, otherwise the user confirms first
  const clearForm = () => {
    if (!hasItemData) {
      resetItem();
      setSaveMessage(null);
      return;
    }
    Alert.alert("Clear all captured and entered details?", "Barcode history already recorded is kept.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: () => {
          resetItem();
          setSaveMessage(null);
          announce("Form cleared.");
        },
      },
    ]);
  };

  const showSaveError = (text) => {
    setSaveMessage({ type: "error", text });
    announce(text);
  };

  const saveProduct = async () => {
    // A second tap before the first save finishes is ignored
    if (savingRef.current) return;
    setSaveMessage(null);

    const current = formRef.current;
    const problem = findCaptureProblem(current, toDateOnly(new Date()));
    if (problem) {
      showSaveError(problem);
      return;
    }

    // Every reading on the form must be in the barcode history before the item is saved, so it stays traceable
    const accepted = sessionRef.current.readings.filter((reading) => reading.accepted);
    if (accepted.some((reading) => reading.status === "recording")) {
      showSaveError("The barcode history is still being recorded. Please try again in a moment.");
      return;
    }
    const unrecorded = accepted.filter((reading) => reading.status !== "recorded").length;
    if (unrecorded > 0) {
      showSaveError(
        `${unrecorded} barcode${unrecorded === 1 ? " used on this form isn't" : "s used on this form aren't"} in the barcode history yet. Use Retry barcode history above so this item stays traceable to its barcodes.`
      );
      return;
    }

    savingRef.current = true;
    setSaving(true);
    changeScanning(false);
    setOpenDate(null);
    try {
      let duplicates;
      try {
        duplicates = await checkDuplicates({
          gtins: gtinLookupValues(current.gtin.trim()),
          skus: [current.sku.trim()],
          serialNumbers: current.serialNumber.trim() ? [current.serialNumber.trim()] : [],
        });
      } catch (err) {
        console.warn("Inventory duplicate check failed:", err);
        setGtinCheck({ status: "unavailable" });
        showSaveError("Inventory duplicate check unavailable, so nothing was saved. The details are kept; try again once the check works.");
        return;
      }
      // The fresh check also brings the GTIN's status on the form up to date
      setGtinCheck(duplicates.gtin ? { status: "found", message: duplicates.gtin } : { status: "clear" });
      const found = Object.values(duplicates);
      if (found.length > 0) {
        showSaveError(`${found.join(" ")} Nothing was saved.`);
        return;
      }

      // One transaction saves the product, batch, stock, intake movement and audit entry and links the scans
      const variables = buildReceiptVariables(current, acceptedReadingIds(sessionRef.current));
      await createReceipt(variables);

      const warehouse = locationOptions.find((option) => option.value === variables.locationId)?.label;
      const units = `${variables.quantityReceived} unit${variables.quantityReceived === 1 ? "" : "s"}`;
      const text = `Product saved: ${variables.name} (SKU ${variables.sku}), batch ${variables.batchNumber}, ${units} at ${warehouse}.`;
      resetItem();
      setSaveMessage({ type: "success", text });
      announce(text);
    } catch (err) {
      // Nothing was saved, so the form keeps everything for another try
      console.error("Failed to save captured inventory:", err);
      showSaveError(describeSaveError(err));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  // A manufacturer's country is shown when it has one, like Create Inventory
  const manufacturerOptions = (manufacturerData?.manufacturers ?? []).map((m) => ({
    value: m.id,
    label: m.country ? `${m.name} (${m.country})` : m.name,
  }));
  const supplierOptions = (supplierData?.suppliers ?? []).map((s) => ({ value: s.id, label: s.name }));
  const locationOptions = (locationData?.inventoryLocations ?? []).map((l) => ({ value: l.id, label: l.name }));

  const serialized = form.serialNumber.trim() !== "";
  const recorded = session.readings.filter((reading) => reading.status === "recorded").length;
  const failed = session.readings.filter((reading) => reading.status === "failed").length;
  const recording = session.readings.filter((reading) => reading.status === "recording").length;

  // Checking, product found, no duplicate found, or check unavailable
  const gtinStatusText = {
    checking: "Checking inventory for this GTIN...",
    clear: "No duplicate found: this GTIN isn't in inventory yet.",
    found: gtinCheck.message,
    unavailable: "Inventory duplicate check unavailable. You can continue scanning. Saving the product requires this check.",
  }[gtinCheck.status];

  // Every text field: its visible label, form field, and screen reader name
  const textInput = (field, label, props = {}) => (
    <TextInput
      style={[styles.input, props.editable === false && styles.inputLocked]}
      value={form[field]}
      onChangeText={(value) => updateField(field, value)}
      placeholderTextColor="#777"
      accessibilityLabel={label}
      editable={!saving}
      {...props}
    />
  );

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title} accessibilityRole="header">Create Product</Text>
        <Text style={styles.subtitle}>
          Capture a new product from its box label, or enter the details by hand. Products already in the system
          can't be added again here.
        </Text>

        <View style={styles.cameraCard}>
          <Text style={styles.cardHeading} accessibilityRole="header">Camera Scanner</Text>
          <Text style={styles.helpText}>
            Scan one box at a time: its GTIN barcode and its batch / serial barcode, in either order. Check the details
            below match that box before saving.
          </Text>

          <View style={styles.cameraPreview}>
            {scanning ? (
              <CameraView
                facing="back"
                style={styles.camera}
                onBarcodeScanned={handleBarcodeScanned}
                barcodeScannerSettings={{ barcodeTypes: BARCODE_TYPES }}
              />
            ) : (
              <>
                <MaterialCommunityIcons name="camera-outline" size={70} color="#666" />
                <Text style={styles.cameraText}>Camera off</Text>
              </>
            )}
          </View>

          <TouchableOpacity
            style={[styles.scanButton, scanning && styles.stopButton, saving && styles.disabledButton]}
            accessibilityRole="button"
            accessibilityState={{ disabled: saving }}
            disabled={saving}
            onPress={toggleScanning}
          >
            <MaterialCommunityIcons name={scanning ? "stop-circle-outline" : "barcode-scan"} size={22} color="white" />
            <Text style={styles.scanButtonText}>{scanning ? "Stop Scanning" : "Scan Product Barcode"}</Text>
          </TouchableOpacity>

          {permissionMessage ? <Text style={styles.errorText}>{permissionMessage}</Text> : null}

          {/* The latest reading's result and what the label still needs, as text rather than colour alone */}
          {scanFeedback ? (
            <View style={[styles.feedbackBox, scanFeedback.problem && styles.feedbackProblem]}>
              {scanFeedback.message ? <Text style={styles.feedbackText}>{scanFeedback.message}</Text> : null}
              <Text style={styles.feedbackProgress}>{scanFeedback.progress}</Text>
              {scanFeedback.notice ? <Text style={styles.feedbackNotice}>{scanFeedback.notice}</Text> : null}
            </View>
          ) : null}

          {session.readings.length > 0 ? (
            <View style={styles.recordRow}>
              <Text style={failed ? styles.errorText : styles.helpText}>
                {/* Scan records only, not the product; unrecorded ones live in this screen's memory until Clear Form or the app closes */}
                {failed > 0
                  ? `${failed} reading${failed === 1 ? "" : "s"} couldn't be added to the barcode history yet. They are kept on this phone only until you clear the form or close the app.`
                  : recording > 0
                    ? "Recording barcode history..."
                    : `Barcode history recorded (${recorded} reading${recorded === 1 ? "" : "s"}). The product is saved only when you press Save Product.`}
              </Text>
              {failed > 0 ? (
                <TouchableOpacity style={styles.retryButton} accessibilityRole="button" onPress={retryBarcodeHistory}>
                  <Text style={styles.retryText}>Retry barcode history</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}
        </View>

        <View style={styles.resultCard}>
          <Text style={styles.cardHeading} accessibilityRole="header">Product Information</Text>

          <Text style={styles.inputLabel}>Product Name *</Text>
          {textInput("productName", "Product Name", { placeholder: "e.g. Ankura TAA Stent Graft" })}

          <Text style={styles.inputLabel}>SKU (our stock code) *</Text>
          {textInput("sku", "SKU", {
            placeholder: "e.g. ANK-0238",
            accessibilityHint: "Your own unique code for this product, not the manufacturer's REF",
          })}
          <Text style={styles.helpText}>Your own unique code for this product, not the manufacturer's REF.</Text>

          <Text style={styles.inputLabel}>Manufacturer REF (printed on the box)</Text>
          {textInput("manufacturerReference", "Manufacturer REF", {
            placeholder: "e.g. TAA38368160",
            accessibilityHint: "The manufacturer's catalogue number; several GTINs can share one REF",
          })}
          <Text style={styles.helpText}>The manufacturer's catalogue number. Several GTINs can share one REF.</Text>

          <Text style={styles.inputLabel}>GTIN *</Text>
          {textInput("gtin", "GTIN", { placeholder: "Scanned, or 8 to 14 digits", keyboardType: "number-pad" })}
          {gtinStatusText ? (
            <Text style={gtinCheck.status === "found" || gtinCheck.status === "unavailable" ? styles.errorText : styles.helpText}>
              {gtinStatusText}
            </Text>
          ) : null}
          {gtinCheck.status === "unavailable" ? (
            <TouchableOpacity style={styles.retryButton} accessibilityRole="button" disabled={saving} onPress={retryDuplicateCheck}>
              <Text style={styles.retryText}>Retry duplicate check</Text>
            </TouchableOpacity>
          ) : null}

          <Text style={styles.inputLabel}>Manufacturer *</Text>
          <SelectField
            label="Manufacturer"
            placeholder="Select a manufacturer"
            options={manufacturerOptions}
            value={form.manufacturerId}
            onChange={(value) => updateField("manufacturerId", value)}
            searchLabel="Search manufacturers"
            emptyText="No manufacturers match your search."
            disabled={saving}
          />

          <Text style={styles.inputLabel}>Category</Text>
          {textInput("category", "Category", { placeholder: "e.g. Stent Grafts" })}
        </View>

        <View style={styles.resultCard}>
          <Text style={styles.cardHeading} accessibilityRole="header">Batch and Stock</Text>

          <Text style={styles.inputLabel}>Batch / Lot Number *</Text>
          {textInput("batchNumber", "Batch / Lot Number", { placeholder: "Scanned, or as printed after LOT" })}

          <Text style={styles.inputLabel}>Serial Number</Text>
          {textInput("serialNumber", "Serial Number", { placeholder: "Scanned, or as printed after SN" })}

          <DateField
            label="Expiry Date"
            value={form.expiryDate}
            open={openDate === "expiryDate"}
            onOpen={() => setOpenDate("expiryDate")}
            onClose={() => setOpenDate(null)}
            onChange={(value) => updateField("expiryDate", value)}
            disabled={saving}
          />

          <DateField
            label="Manufacture Date"
            value={form.manufactureDate}
            open={openDate === "manufactureDate"}
            onOpen={() => setOpenDate("manufactureDate")}
            onClose={() => setOpenDate(null)}
            onChange={(value) => updateField("manufactureDate", value)}
            maximumDate={new Date()}
            disabled={saving}
          />

          <Text style={styles.inputLabel}>Supplier *</Text>
          <SelectField
            label="Supplier"
            placeholder="Select a supplier"
            options={supplierOptions}
            value={form.supplierId}
            onChange={(value) => updateField("supplierId", value)}
            searchLabel="Search suppliers"
            emptyText="No suppliers match your search."
            disabled={saving}
          />

          <Text style={styles.inputLabel}>Warehouse *</Text>
          <SelectField
            label="Warehouse"
            placeholder="Select a warehouse"
            options={locationOptions}
            value={form.locationId}
            onChange={(value) => updateField("locationId", value)}
            emptyText="No warehouses match your search."
            disabled={saving}
          />

          <Text style={styles.inputLabel}>Quantity Received *</Text>
          {/* A box with a serial number is a single unit, so its quantity can't be changed */}
          {serialized
            ? textInput("quantity", "Quantity Received", { value: "1", editable: false })
            : textInput("quantity", "Quantity Received", { placeholder: "e.g. 10", keyboardType: "number-pad" })}
          {serialized ? <Text style={styles.helpText}>Serialised box: the quantity is always 1.</Text> : null}

          <Text style={styles.inputLabel}>Purchase Price (R) *</Text>
          {textInput("purchasePrice", "Purchase Price", { placeholder: "e.g. 15000.00", keyboardType: "decimal-pad" })}
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.disabledButton]}
          accessibilityRole="button"
          accessibilityState={{ disabled: saving, busy: saving }}
          disabled={saving}
          onPress={saveProduct}
        >
          <MaterialCommunityIcons name="content-save" size={22} color="white" />
          <Text style={styles.saveText}>{saving ? "Saving..." : "Save Product"}</Text>
        </TouchableOpacity>

        {/* Saving progress, problems and the result stay next to the button that caused them */}
        {saving ? <Text style={styles.helpText}>Saving the product, batch and stock...</Text> : null}
        {saveMessage ? (
          <Text
            style={saveMessage.type === "error" ? styles.errorText : styles.successText}
            accessibilityRole={saveMessage.type === "error" ? "alert" : "text"}
          >
            {saveMessage.text}
          </Text>
        ) : null}

        <TouchableOpacity
          style={[styles.clearButton, saving && styles.disabledButton]}
          accessibilityRole="button"
          accessibilityState={{ disabled: saving }}
          disabled={saving}
          onPress={clearForm}
        >
          <MaterialCommunityIcons name="eraser" size={22} color="white" />
          <Text style={styles.clearText}>Clear Form</Text>
        </TouchableOpacity>
      </ScrollView>
      <BottomNavigation navigation={navigation} currentScreen="Capture" />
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
    paddingBottom: 100,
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
    marginTop: 12,
    marginBottom: 18,
    overflow: "hidden",
  },

  cameraText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 12,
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

  stopButton: {
    backgroundColor: "#555555",
  },

  disabledButton: {
    opacity: 0.6,
  },

  scanButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 10,
  },

  feedbackBox: {
    marginTop: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#2E7D32",
    backgroundColor: "#1A1A1A",
  },

  feedbackProblem: {
    borderColor: "#D32F2F",
  },

  feedbackText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  feedbackProgress: {
    color: "#CCCCCC",
    marginTop: 6,
  },

  feedbackNotice: {
    color: "#CCCCCC",
    marginTop: 6,
    fontStyle: "italic",
  },

  recordRow: {
    marginTop: 12,
  },

  retryButton: {
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D32F2F",
    paddingVertical: 10,
    alignItems: "center",
  },

  retryText: {
    color: "#FFFFFF",
    fontWeight: "600",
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

  inputLocked: {
    color: "#AAAAAA",
  },

  helpText: {
    color: "#AAAAAA",
    marginTop: 6,
  },

  errorText: {
    color: "#FF8A80",
    marginTop: 8,
    fontWeight: "600",
  },

  successText: {
    color: "#A5D6A7",
    marginTop: 8,
    fontWeight: "600",
  },

  // Pop-up list fields, laid out like the text inputs with the pop-up styled like Create Inventory's
  selectButton: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  selectText: { color: "#FFFFFF", fontSize: 16 },
  placeholderText: { color: "#777", fontSize: 16 },
  searchInput: { marginBottom: 10 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 20 },
  modalContent: { backgroundColor: "#1E1E1E", borderRadius: 16, padding: 20, maxHeight: "70%" },
  dropdownOption: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#333333" },

  dateRow: { flexDirection: "row", alignItems: "center" },
  dateButton: { flex: 1 },
  clearDateButton: { marginLeft: 10, paddingHorizontal: 14, height: 55, justifyContent: "center", borderRadius: 14, borderWidth: 1, borderColor: "#333" },
  clearDateText: { color: "#FFFFFF", fontWeight: "600" },

  saveButton: {
    marginTop: 30,
    backgroundColor: "#D32F2F",
    height: 58,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },

  saveText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 10,
  },

  clearButton: {
    marginTop: 16,
    marginBottom: 25,
    height: 54,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#3A3A3A",
    backgroundColor: "#1E1E1E",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },

  clearText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 10,
  },
});

// Expo, n.d.a. Camera (Expo SDK 57). [online] Available at: <https://docs.expo.dev/versions/v57.0.0/sdk/camera/> [Accessed 25 October 2026].
// Expo, n.d.b. Crypto (Expo SDK 57). [online] Available at: <https://docs.expo.dev/versions/v57.0.0/sdk/crypto/> [Accessed 25 October 2026].
// Expo, n.d.c. Expo Vector Icons. [online] Available at: <https://docs.expo.dev/guides/icons/> [Accessed 25 October 2026].
// Firebase, n.d. Use generated web SDKs. [online] Available at: <https://firebase.google.com/docs/sql-connect/web-sdk> [Accessed 25 October 2026].
// React, n.d. useRef. [online] Available at: <https://react.dev/reference/react/useRef> [Accessed 25 October 2026].
// React Native, n.d.a. AccessibilityInfo. [online] Available at: <https://reactnative.dev/docs/0.86/accessibilityinfo> [Accessed 25 October 2026].
// React Native, n.d.b. AppState. [online] Available at: <https://reactnative.dev/docs/0.86/appstate> [Accessed 25 October 2026].
// React Native Community, n.d. React Native DateTimePicker. [online] Available at: <https://github.com/react-native-datetimepicker/datetimepicker> [Accessed 25 October 2026].
// React Navigation, n.d. Navigation events. [online] Available at: <https://reactnavigation.org/docs/navigation-events/> [Accessed 25 October 2026].
