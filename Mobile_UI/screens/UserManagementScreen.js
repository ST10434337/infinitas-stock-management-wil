import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";
import { useListUsers } from "@dataconnect/generated/react";

export default function UserManagementScreen({ navigation }) {
    const [search, setSearch] = useState("");
    const {
        data,
        isPending: loading,
        error,
    } = useListUsers();

    const users = data?.users ?? [];
    const handleFeatureUnavailable = (actionName) => {
        Alert.alert("Feature Unavailable", `${actionName} is coming soon.`);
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
                    onPress={() => handleFeatureUnavailable("Add New User")}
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
                                    onPress={() => handleFeatureUnavailable("Edit User")}
                                >
                                    <MaterialCommunityIcons name="pencil" size={18} color="#FFFFFF" />
                                    <Text style={styles.buttonText}>Edit</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.passwordButton}
                                    onPress={() => handleFeatureUnavailable("Change Password")}
                                >
                                    <MaterialCommunityIcons name="lock-reset" size={18} color="#FFFFFF" />
                                    <Text style={styles.buttonText}>Password</Text>
                                </TouchableOpacity>

                                 <TouchableOpacity
                                    style={styles.deleteButton}
                                    onPress={() => handleFeatureUnavailable("Delete User")}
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
});