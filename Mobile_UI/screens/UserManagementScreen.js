import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    Alert,
    Modal,
    ToastAndroid,
    Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";
import { useListUsers, useCreateUser } from "@dataconnect/generated/react";

const ROLES = [
    { label: "Administrator", value: "ADMIN" },
    { label: "Manager", value: "MANAGER" },
    { label: "Sales Representative", value: "SALES_REP" },
    { label: "Inventory Clerk", value: "INVENTORY_CLERK" },
    { label: "Supplier Coordinator", value: "SUPPLIER_COORDINATOR" },
];

export default function UserManagementScreen({ navigation }) {
    const [search, setSearch] = useState("");
    const [modalVisible, setModalVisible] = useState(false);
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("SALES_REP");

    const {
        data,
        isPending: loading,
        error,
        refetch,
    } = useListUsers();

    const createUserMutation = useCreateUser();

    const users = data?.users ?? [];
    const handleFeatureUnavailable = () => {
        if (Platform.OS === "android") {
            ToastAndroid.show("To Be implemented for Task 3", ToastAndroid.SHORT); // (React Native, 2026)
        } else {
            Alert.alert("Feature Unavailable", "To Be implemented for Task 3");
        }
    };

    const handleCreateUser = () => {
        if (!firstName || !lastName || !email) {
            Alert.alert("Missing Information", "First name, last name, and email are required.");
            return;
        }

        createUserMutation.mutate(
            {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                username: username.trim() || null,
                email: email.trim(),
                role: role,
            },
            {
                onSuccess: () => {
                    Alert.alert("Success", "User created successfully.");
                    setModalVisible(false);
                    setFirstName("");
                    setLastName("");
                    setUsername("");
                    setEmail("");
                    setRole("SALES_REP");
                    refetch();
                },
                onError: (err) => {
                    Alert.alert("Error", err.message || "Failed to create user.");
                },
            }
        );
    };
    const filteredUsers = users.filter(
        (u) =>
            `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
            u.username?.toLowerCase().includes(search.toLowerCase())
    );
    if (error) {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.emptyText}>{error.message}</Text>
            </SafeAreaView>
        );
    }
    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.title}>User Management</Text>
                <Text style={styles.subtitle}>Manage system users</Text>

                {/* Search */}
                <View style={styles.searchContainer}>
                    <MaterialCommunityIcons name="magnify" size={24} color="#888888" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search users..."
                        placeholderTextColor="#777777"
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>

                {/* Add User */}
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={handleFeatureUnavailable}
                >
                    <Ionicons name="person-add" size={22} color="#FFFFFF" />
                    <Text style={styles.addButtonText}>Add New User</Text>
                </TouchableOpacity>

                {loading ? (
                    <ActivityIndicator size="large" color="#1565C0" style={{ marginTop: 20 }} />
                ) : filteredUsers.length === 0 ? (
                    <Text style={styles.emptyText}>No users found.</Text>
                ) : (
                    filteredUsers.map((user) => (
                        <View key={user.id} style={styles.userCard}>
                            <View style={styles.userHeader}>
                                <View>
                                    <Text style={styles.userName}>
                                        {user.firstName} {user.lastName}
                                    </Text>
                                    <Text style={styles.userInfo}>Username: {user.username || "N/A"}</Text>
                                    <Text style={styles.userInfo}>Role: {user.role}</Text>
                                </View>

                                <View
                                    style={[
                                        styles.statusBadge,
                                        { backgroundColor: user.active ? "#4CAF50" : "#D32F2F" },
                                    ]}
                                >
                                    <Text style={styles.statusText}>
                                        {user.active ? "Active" : "Inactive"}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.buttonRow}>
                                <TouchableOpacity
                                    style={styles.editButton}
                                    onPress={handleFeatureUnavailable}
                                >
                                    <MaterialCommunityIcons name="pencil" size={18} color="#FFFFFF" />
                                    <Text style={styles.buttonText}>Edit</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.passwordButton}
                                    onPress={handleFeatureUnavailable}
                                >
                                    <MaterialCommunityIcons name="lock-reset" size={18} color="#FFFFFF" />
                                    <Text style={styles.buttonText}>Password</Text>
                                </TouchableOpacity>

                                 <TouchableOpacity
                                    style={styles.deleteButton}
                                    onPress={handleFeatureUnavailable}
                                >
                                    <MaterialCommunityIcons name="delete" size={18} color="#FFFFFF" />
                                    <Text style={styles.buttonText}>Delete</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}

                <TouchableOpacity
                    style={styles.homeButton}
                    onPress={() => navigation.navigate("Home")}
                >
                    <Ionicons name="home-outline" size={22} color="#FFFFFF" />
                    <Text style={styles.homeButtonText}>Back to Home</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Create User Modal */}
            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Create New User</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close" size={24} color="#888888" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            <Text style={styles.modalLabel}>First Name *</Text>
                            <TextInput
                                style={styles.modalInput}
                                value={firstName}
                                onChangeText={setFirstName}
                                placeholder="First Name"
                                placeholderTextColor="#777"
                            />

                            <Text style={styles.modalLabel}>Last Name *</Text>
                            <TextInput
                                style={styles.modalInput}
                                value={lastName}
                                onChangeText={setLastName}
                                placeholder="Last Name"
                                placeholderTextColor="#777"
                            />

                            <Text style={styles.modalLabel}>Username</Text>
                            <TextInput
                                style={styles.modalInput}
                                value={username}
                                onChangeText={setUsername}
                                placeholder="Username"
                                placeholderTextColor="#777"
                                autoCapitalize="none"
                            />

                            <Text style={styles.modalLabel}>Email Address *</Text>
                            <TextInput
                                style={styles.modalInput}
                                value={email}
                                onChangeText={setEmail}
                                placeholder="Email Address"
                                placeholderTextColor="#777"
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />

                            <Text style={styles.modalLabel}>Role *</Text>
                            <View style={{ marginBottom: 15 }}>
                                {ROLES.map((r) => (
                                    <TouchableOpacity
                                        key={r.value}
                                        style={[
                                            styles.roleSelectOption,
                                            role === r.value && styles.selectedRoleOption,
                                        ]}
                                        onPress={() => setRole(r.value)}
                                    >
                                        <Text
                                            style={[
                                                styles.roleSelectText,
                                                role === r.value && styles.selectedRoleText,
                                            ]}
                                        >
                                            {r.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <TouchableOpacity
                                style={styles.submitCreateButton}
                                onPress={handleCreateUser}
                                disabled={createUserMutation.isPending}
                            >
                                <Text style={styles.submitCreateText}>
                                    {createUserMutation.isPending ? "Creating..." : "Save User"}
                                </Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            <BottomNavigation navigation={navigation} currentScreen="User Management" />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#111111", paddingHorizontal: 20, paddingTop: 20 },
    title: { color: "#FFFFFF", fontSize: 34, fontWeight: "700" },
    subtitle: { color: "#AAAAAA", fontSize: 16, marginTop: 6, marginBottom: 25 },
    searchContainer: { flexDirection: "row", alignItems: "center", backgroundColor: "#1E1E1E", borderRadius: 14, borderWidth: 1, borderColor: "#2F2F2F", paddingHorizontal: 15, height: 55, marginBottom: 18 },
    searchInput: { flex: 1, color: "#FFFFFF", marginLeft: 10, fontSize: 16 },
    addButton: { backgroundColor: "#1565C0", height: 58, borderRadius: 14, flexDirection: "row", justifyContent: "center", alignItems: "center", marginBottom: 25 },
    addButtonText: { color: "#FFFFFF", fontSize: 17, fontWeight: "700", marginLeft: 10 },
    userCard: { backgroundColor: "#1E1E1E", borderRadius: 18, padding: 20, marginBottom: 18, borderWidth: 1, borderColor: "#2F2F2F" },
    userHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
    userName: { color: "#FFFFFF", fontSize: 22, fontWeight: "700", marginBottom: 8 },
    userInfo: { color: "#BBBBBB", fontSize: 15, marginBottom: 4 },
    statusBadge: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
    statusText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
    buttonRow: { flexDirection: "row", justifyContent: "space-between" },
    editButton: { flex: 1, backgroundColor: "#1976D2", borderRadius: 12, height: 48, justifyContent: "center", alignItems: "center", flexDirection: "row", marginRight: 5 },
    passwordButton: { flex: 1, backgroundColor: "#FF9800", borderRadius: 12, height: 48, justifyContent: "center", alignItems: "center", flexDirection: "row", marginHorizontal: 5 },
    deleteButton: { flex: 1, backgroundColor: "#D32F2F", borderRadius: 12, height: 48, justifyContent: "center", alignItems: "center", flexDirection: "row", marginLeft: 5 },
    buttonText: { color: "#FFFFFF", fontWeight: "700", marginLeft: 6, fontSize: 13 },
    homeButton: { backgroundColor: "#1565C0", height: 58, borderRadius: 14, justifyContent: "center", alignItems: "center", flexDirection: "row", marginTop: 15, marginBottom: 110 },
    homeButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700", marginLeft: 10 },
    emptyText: { color: "#888888", textAlign: "center", marginTop: 20, fontSize: 16 },

    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 20 },
    modalContent: { backgroundColor: "#1E1E1E", borderRadius: 18, padding: 20, maxHeight: "85%", borderWidth: 1, borderColor: "#333333" },
    modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 15 },
    modalTitle: { color: "#FFFFFF", fontSize: 20, fontWeight: "700" },
    modalLabel: { color: "#AAAAAA", fontSize: 13, fontWeight: "600", marginBottom: 6 },
    modalInput: { backgroundColor: "#111111", borderWidth: 1, borderColor: "#333333", borderRadius: 10, color: "#FFFFFF", paddingHorizontal: 12, height: 48, fontSize: 15, marginBottom: 14 },
    roleSelectOption: { backgroundColor: "#111111", borderRadius: 10, borderWidth: 1, borderColor: "#333333", paddingVertical: 10, paddingHorizontal: 14, marginBottom: 8 },
    selectedRoleOption: { backgroundColor: "#1565C0", borderColor: "#1E88E5" },
    roleSelectText: { color: "#888888", fontSize: 14, fontWeight: "600" },
    selectedRoleText: { color: "#FFFFFF" },
    submitCreateButton: { backgroundColor: "#1565C0", borderRadius: 12, height: 50, justifyContent: "center", alignItems: "center", marginTop: 10, marginBottom: 10 },
    submitCreateText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
});

/*
React Native. 2026. ToastAndroid. [Online]. Available at: https://reactnative.dev/docs/toastandroid [Accessed 2 October 2026].
*/