import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  StyleSheet,
  ActivityIndicator,
  ToastAndroid,
  Platform,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import {
  useListManufacturers,
  useListSuppliers,
  useListInventoryLocations,
  useListHospitals,
  useListSalesReps,
  useCreateManufacturerRecord,
  useDeleteManufacturerRecord,
  useCreateSupplierRecord,
  useDeleteSupplierRecord,
  useCreateLocationRecord,
  useDeleteLocationRecord,
  useCreateHospitalRecord,
  useDeleteHospitalRecord,
  useCreateSalesRepUser,
  useDeleteUserRecord,
} from "@dataconnect/generated/react";

export default function ManagementDataScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState("manufacturers"); // manufacturers, suppliers, locations, hospitals, salesReps
  const [modalVisible, setModalVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [mName, setMName] = useState("");
  const [mCountry, setMCountry] = useState("");
  const [mEmail, setMEmail] = useState("");
  const [mPhone, setMPhone] = useState("");

  const [sName, setSName] = useState("");
  const [sManufacturerId, setSManufacturerId] = useState("");
  const [sEmail, setSEmail] = useState("");
  const [sPhone, setSPhone] = useState("");
  const [sCurrency, setSCurrency] = useState("ZAR");

  const [lName, setLName] = useState("");
  const [lDescription, setLDescription] = useState("");

  const [hCode, setHCode] = useState("");
  const [hName, setHName] = useState("");
  const [hAddress, setHAddress] = useState("");
  const [hPhone, setHPhone] = useState("");
  const [hEmail, setHEmail] = useState("");

  const [uFirstName, setUFirstName] = useState("");
  const [uLastName, setULastName] = useState("");
  const [uEmail, setUEmail] = useState("");
  const [uUsername, setUUsername] = useState("");

  // Data queries
  const { data: mData, refetch: refetchM, isLoading: loadingM } = useListManufacturers();
  const { data: sData, refetch: refetchS, isLoading: loadingS } = useListSuppliers();
  const { data: lData, refetch: refetchL, isLoading: loadingL } = useListInventoryLocations();
  const { data: hData, refetch: refetchH, isLoading: loadingH } = useListHospitals();
  const { data: rData, refetch: refetchR, isLoading: loadingR } = useListSalesReps();

  // Mutations
  const { mutateAsync: createManufacturer } = useCreateManufacturerRecord();
  const { mutateAsync: deleteManufacturer } = useDeleteManufacturerRecord();

  const { mutateAsync: createSupplier } = useCreateSupplierRecord();
  const { mutateAsync: deleteSupplier } = useDeleteSupplierRecord();

  const { mutateAsync: createLocation } = useCreateLocationRecord();
  const { mutateAsync: deleteLocation } = useDeleteLocationRecord();

  const { mutateAsync: createHospital } = useCreateHospitalRecord();
  const { mutateAsync: deleteHospital } = useDeleteHospitalRecord();

  const { mutateAsync: createSalesRep } = useCreateSalesRepUser();
  const { mutateAsync: deleteUser } = useDeleteUserRecord();

  const showToast = (message) => {
    if (Platform.OS === "android") {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    } else {
      Alert.alert("Success", message);
    }
  };

  const resetForms = () => {
    setMName(""); setMCountry(""); setMEmail(""); setMPhone("");
    setSName(""); setSManufacturerId(""); setSEmail(""); setSPhone(""); setSCurrency("ZAR");
    setLName(""); setLDescription("");
    setHCode(""); setHName(""); setHAddress(""); setHPhone(""); setHEmail("");
    setUFirstName(""); setULastName(""); setUEmail(""); setUUsername("");
  };

  const handleAdd = async () => {
    setIsSubmitting(true);
    try {
      if (activeTab === "manufacturers") {
        if (!mName.trim()) throw new Error("Manufacturer name is required.");
        await createManufacturer({ name: mName.trim(), country: mCountry || undefined, email: mEmail || undefined, phone: mPhone || undefined });
        showToast("Manufacturer created");
        refetchM();
      } else if (activeTab === "suppliers") {
        if (!sName.trim()) throw new Error("Supplier name is required.");
        await createSupplier({ name: sName.trim(), manufacturerId: sManufacturerId || undefined, email: sEmail || undefined, phone: sPhone || undefined, currency: sCurrency || undefined });
        showToast("Supplier created");
        refetchS();
      } else if (activeTab === "locations") {
        if (!lName.trim()) throw new Error("Location name is required.");
        await createLocation({ name: lName.trim(), description: lDescription || undefined });
        showToast("Location created");
        refetchL();
      } else if (activeTab === "hospitals") {
        if (!hCode.trim() || !hName.trim()) throw new Error("Customer code and Hospital name are required.");
        await createHospital({ customerCode: hCode.trim(), name: hName.trim(), address: hAddress || undefined, phone: hPhone || undefined, email: hEmail || undefined });
        showToast("Hospital created");
        refetchH();
      } else if (activeTab === "salesReps") {
        if (!uFirstName.trim() || !uLastName.trim() || !uEmail.trim()) throw new Error("First name, last name, and email are required.");
        const id = `user-${Date.now()}`;
        await createSalesRep({ id, firstName: uFirstName.trim(), lastName: uLastName.trim(), email: uEmail.trim(), username: uUsername || undefined });
        showToast("Sales Rep created");
        refetchR();
      }

      setModalVisible(false);
      resetForms();
    } catch (err) {
      Alert.alert("Error", err.message || "Failed to create record.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (id, name) => {
    Alert.alert(
      "Confirm Deletion",
      `Are you sure you want to permanently delete "${name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              if (activeTab === "manufacturers") {
                await deleteManufacturer({ id });
                showToast(`Deleted ${name}`);
                refetchM();
              } else if (activeTab === "suppliers") {
                await deleteSupplier({ id });
                showToast(`Deleted ${name}`);
                refetchS();
              } else if (activeTab === "locations") {
                await deleteLocation({ id });
                showToast(`Deleted ${name}`);
                refetchL();
              } else if (activeTab === "hospitals") {
                await deleteHospital({ id });
                showToast(`Deleted ${name}`);
                refetchH();
              } else if (activeTab === "salesReps") {
                await deleteUser({ id });
                showToast(`Deleted ${name}`);
                refetchR();
              }
            } catch (err) {
              Alert.alert("Error", err.message || "Failed to delete record.");
            }
          },
        },
      ]
    );
  };

  const tabs = [
    { id: "manufacturers", label: "Manufacturers", icon: "factory" },
    { id: "suppliers", label: "Suppliers", icon: "truck-delivery" },
    { id: "locations", label: "Locations", icon: "map-marker" },
    { id: "hospitals", label: "Hospitals", icon: "hospital-building" },
    { id: "salesReps", label: "Sales Reps", icon: "account-badge" },
  ];

  return (
    <View style={styles.container}>
      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 10 }}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tabButton, isActive && styles.tabButtonActive]}
                onPress={() => setActiveTab(tab.id)}
              >
                <MaterialCommunityIcons
                  name={tab.icon}
                  size={18}
                  color={isActive ? "#FFFFFF" : "#888888"}
                />
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Main List */}
      <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
        {activeTab === "manufacturers" && (
          <>
            {loadingM && <ActivityIndicator size="large" color="#0066CC" style={{ marginTop: 20 }} />}
            {(mData?.manufacturers || []).map((m) => (
              <View key={m.id} style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{m.name}</Text>
                  {m.country && <Text style={styles.cardSub}>Country: {m.country}</Text>}
                  {m.email && <Text style={styles.cardSub}>Email: {m.email}</Text>}
                </View>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(m.id, m.name)}>
                  <Ionicons name="trash-outline" size={20} color="#FF5252" />
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}

        {activeTab === "suppliers" && (
          <>
            {loadingS && <ActivityIndicator size="large" color="#0066CC" style={{ marginTop: 20 }} />}
            {(sData?.suppliers || []).map((s) => (
              <View key={s.id} style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{s.name}</Text>
                  {s.manufacturer?.name && <Text style={styles.cardSub}>Manufacturer: {s.manufacturer.name}</Text>}
                  <Text style={styles.cardSub}>Currency: {s.currency || "ZAR"}</Text>
                </View>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(s.id, s.name)}>
                  <Ionicons name="trash-outline" size={20} color="#FF5252" />
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}

        {activeTab === "locations" && (
          <>
            {loadingL && <ActivityIndicator size="large" color="#0066CC" style={{ marginTop: 20 }} />}
            {(lData?.inventoryLocations || []).map((l) => (
              <View key={l.id} style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{l.name}</Text>
                  {l.description && <Text style={styles.cardSub}>{l.description}</Text>}
                </View>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(l.id, l.name)}>
                  <Ionicons name="trash-outline" size={20} color="#FF5252" />
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}

        {activeTab === "hospitals" && (
          <>
            {loadingH && <ActivityIndicator size="large" color="#0066CC" style={{ marginTop: 20 }} />}
            {(hData?.hospitals || []).map((h) => (
              <View key={h.id} style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{h.name}</Text>
                  <Text style={styles.cardSub}>Code: {h.customerCode}</Text>
                  {h.address && <Text style={styles.cardSub}>Address: {h.address}</Text>}
                </View>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(h.id, h.name)}>
                  <Ionicons name="trash-outline" size={20} color="#FF5252" />
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}

        {activeTab === "salesReps" && (
          <>
            {loadingR && <ActivityIndicator size="large" color="#0066CC" style={{ marginTop: 20 }} />}
            {(rData?.users || []).map((r) => (
              <View key={r.id} style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{r.firstName} {r.lastName}</Text>
                  <Text style={styles.cardSub}>Email: {r.email}</Text>
                </View>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(r.id, `${r.firstName} ${r.lastName}`)}>
                  <Ionicons name="trash-outline" size={20} color="#FF5252" />
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}
        <View style={{ height: 90 }} />
      </ScrollView>

      {/* Floating Add Button */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Add Modal */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Add {tabs.find((t) => t.id === activeTab)?.label.slice(0, -1)}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={22} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ marginTop: 12 }}>
              {activeTab === "manufacturers" && (
                <>
                  <Text style={styles.label}>Manufacturer Name *</Text>
                  <TextInput style={styles.input} value={mName} onChangeText={setMName} placeholder="Name" placeholderTextColor="#666" />
                  <Text style={styles.label}>Country</Text>
                  <TextInput style={styles.input} value={mCountry} onChangeText={setMCountry} placeholder="Country" placeholderTextColor="#666" />
                  <Text style={styles.label}>Email</Text>
                  <TextInput style={styles.input} value={mEmail} onChangeText={setMEmail} placeholder="Email" placeholderTextColor="#666" />
                  <Text style={styles.label}>Phone</Text>
                  <TextInput style={styles.input} value={mPhone} onChangeText={setMPhone} placeholder="Phone" placeholderTextColor="#666" />
                </>
              )}

              {activeTab === "suppliers" && (
                <>
                  <Text style={styles.label}>Supplier Name *</Text>
                  <TextInput style={styles.input} value={sName} onChangeText={setSName} placeholder="Name" placeholderTextColor="#666" />
                  <Text style={styles.label}>Currency</Text>
                  <TextInput style={styles.input} value={sCurrency} onChangeText={setSCurrency} placeholder="ZAR" placeholderTextColor="#666" />
                  <Text style={styles.label}>Email</Text>
                  <TextInput style={styles.input} value={sEmail} onChangeText={setSEmail} placeholder="Email" placeholderTextColor="#666" />
                  <Text style={styles.label}>Phone</Text>
                  <TextInput style={styles.input} value={sPhone} onChangeText={setSPhone} placeholder="Phone" placeholderTextColor="#666" />
                </>
              )}

              {activeTab === "locations" && (
                <>
                  <Text style={styles.label}>Location Name *</Text>
                  <TextInput style={styles.input} value={lName} onChangeText={setLName} placeholder="Name" placeholderTextColor="#666" />
                  <Text style={styles.label}>Description</Text>
                  <TextInput style={styles.input} value={lDescription} onChangeText={setLDescription} placeholder="Description" placeholderTextColor="#666" />
                </>
              )}

              {activeTab === "hospitals" && (
                <>
                  <Text style={styles.label}>Customer Code *</Text>
                  <TextInput style={styles.input} value={hCode} onChangeText={setHCode} placeholder="Code" placeholderTextColor="#666" />
                  <Text style={styles.label}>Hospital Name *</Text>
                  <TextInput style={styles.input} value={hName} onChangeText={setHName} placeholder="Hospital Name" placeholderTextColor="#666" />
                  <Text style={styles.label}>Address</Text>
                  <TextInput style={styles.input} value={hAddress} onChangeText={setHAddress} placeholder="Address" placeholderTextColor="#666" />
                  <Text style={styles.label}>Phone</Text>
                  <TextInput style={styles.input} value={hPhone} onChangeText={setHPhone} placeholder="Phone" placeholderTextColor="#666" />
                </>
              )}

              {activeTab === "salesReps" && (
                <>
                  <Text style={styles.label}>First Name *</Text>
                  <TextInput style={styles.input} value={uFirstName} onChangeText={setUFirstName} placeholder="First Name" placeholderTextColor="#666" />
                  <Text style={styles.label}>Last Name *</Text>
                  <TextInput style={styles.input} value={uLastName} onChangeText={setULastName} placeholder="Last Name" placeholderTextColor="#666" />
                  <Text style={styles.label}>Email *</Text>
                  <TextInput style={styles.input} value={uEmail} onChangeText={setUEmail} placeholder="Email" placeholderTextColor="#666" />
                  <Text style={styles.label}>Username</Text>
                  <TextInput style={styles.input} value={uUsername} onChangeText={setUUsername} placeholder="Username" placeholderTextColor="#666" />
                </>
              )}

              <TouchableOpacity style={styles.saveBtn} onPress={handleAdd} disabled={isSubmitting}>
                <Text style={styles.saveBtnText}>{isSubmitting ? "Saving..." : "Save Record"}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  tabContainer: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#222" },
  tabButton: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginRight: 8, backgroundColor: "#1E1E1E" },
  tabButtonActive: { backgroundColor: "#0066CC" },
  tabText: { color: "#888888", fontSize: 13, fontWeight: "600", marginLeft: 6 },
  tabTextActive: { color: "#FFFFFF" },
  listContainer: { padding: 16 },
  card: { backgroundColor: "#1E1E1E", borderRadius: 12, padding: 16, marginBottom: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
  cardSub: { color: "#AAAAAA", fontSize: 12, marginTop: 4 },
  deleteBtn: { padding: 8, backgroundColor: "rgba(255,82,82,0.1)", borderRadius: 8 },
  fab: { position: "absolute", bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: "#0066CC", justifyContent: "center", alignItems: "center", elevation: 5 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: "#1E1E1E", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: "80%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  modalTitle: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
  label: { color: "#AAAAAA", fontSize: 12, textTransform: "uppercase", marginTop: 10, marginBottom: 4 },
  input: { backgroundColor: "#2A2A2A", borderRadius: 8, padding: 12, color: "#FFFFFF", fontSize: 14 },
  saveBtn: { backgroundColor: "#0066CC", borderRadius: 10, padding: 16, alignItems: "center", marginTop: 20 },
  saveBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
});
