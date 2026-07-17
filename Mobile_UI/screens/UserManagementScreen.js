import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import {Ionicons, MaterialCommunityIcons,} from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";

export default function UserManagementScreen({ navigation }) {

  const [users] = useState([
    {
      id: 1,
      fullName: "John Smith",
      username: "jsmith",
      role: "Administrator",
      status: "Active",
    },
    {
      id: 2,
      fullName: "Mary Jones",
      username: "mjones",
      role: "Inventory Clerk",
      status: "Active",
    },
    {
      id: 3,
      fullName: "David Brown",
      username: "dbrown",
      role: "Sales Representative",
      status: "Inactive",
    },
    {
      id: 4,
      fullName: "Sarah White",
      username: "swhite",
      role: "Manager",
      status: "Active",
    },
  ]);

  return (

    <SafeAreaView style={styles.container}>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}

        <Text style={styles.title}>
          User Management
        </Text>

        <Text style={styles.subtitle}>
          Manage system users
        </Text>

        {/* Search */}

        <View style={styles.searchContainer}>

          <MaterialCommunityIcons
            name="magnify"
            size={24}
            color="#888888"
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Search users..."
            placeholderTextColor="#777777"
          />

        </View>

        {/* Add User */}

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate("Create User")}
        >

          <Ionicons
            name="person-add"
            size={22}
            color="#FFFFFF"
          />

          <Text style={styles.addButtonText}>
            Add New User
          </Text>

        </TouchableOpacity>

        {/* Users */}

        {users.map((user) => (

          <View
            key={user.id}
            style={styles.userCard}
          >

            <View style={styles.userHeader}>

              <View>

                <Text style={styles.userName}>
                  {user.fullName}
                </Text>

                <Text style={styles.userInfo}>
                  Username: {user.username}
                </Text>

                <Text style={styles.userInfo}>
                  Role: {user.role}
                </Text>

              </View>

              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor:
                      user.status === "Active"
                        ? "#4CAF50"
                        : "#D32F2F",
                  },
                ]}
              >

                <Text style={styles.statusText}>
                  {user.status}
                </Text>

              </View>

            </View>

            {/* Buttons */}

            <View style={styles.buttonRow}>

              <TouchableOpacity
                style={styles.editButton}
              >

                <MaterialCommunityIcons
                  name="pencil"
                  size={18}
                  color="#FFFFFF"
                />

                <Text style={styles.buttonText}>
                  Edit
                </Text>

              </TouchableOpacity>

              <TouchableOpacity
                style={styles.passwordButton}
              >

                <MaterialCommunityIcons
                  name="lock-reset"
                  size={18}
                  color="#FFFFFF"
                />

                <Text style={styles.buttonText}>
                  Password
                </Text>

              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteButton}
              >

                <MaterialCommunityIcons
                  name="delete"
                  size={18}
                  color="#FFFFFF"
                />

                <Text style={styles.buttonText}>
                  Delete
                </Text>

              </TouchableOpacity>

            </View>

          </View>

        ))}

        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => navigation.navigate("Home")}
        >
        
          <Ionicons
            name="home-outline"
            size={22}
            color="#FFFFFF"
          />
        
          <Text style={styles.homeButtonText}>
            Back to Home
          </Text>
        
        </TouchableOpacity>

      </ScrollView>

      <BottomNavigation
        navigation={navigation}
        currentScreen="User Management"
      />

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

  title: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "700",
  },

  subtitle: {
    color: "#AAAAAA",
    fontSize: 16,
    marginTop: 6,
    marginBottom: 25,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E1E1E",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#2F2F2F",
    paddingHorizontal: 15,
    height: 55,
    marginBottom: 18,
  },

  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    marginLeft: 10,
    fontSize: 16,
  },

  addButton: {
    backgroundColor: "#1565C0",
    height: 58,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 25,
  },

  addButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    marginLeft: 10,
  },

  userCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#2F2F2F",
  },

  userHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },

  userName: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 8,
  },

  userInfo: {
    color: "#BBBBBB",
    fontSize: 15,
    marginBottom: 4,
  },

  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },

  statusText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 12,
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  editButton: {
    flex: 1,
    backgroundColor: "#1976D2",
    borderRadius: 12,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    marginRight: 5,
  },

  passwordButton: {
    flex: 1,
    backgroundColor: "#FF9800",
    borderRadius: 12,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    marginHorizontal: 5,
  },

  deleteButton: {
    flex: 1,
    backgroundColor: "#D32F2F",
    borderRadius: 12,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    marginLeft: 5,
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    marginLeft: 6,
    fontSize: 13,
  },

  homeButton: {
    backgroundColor: "#1565C0",
    height: 58,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    marginTop: 15,
    marginBottom: 110,
  },

  homeButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 10,
  }

});