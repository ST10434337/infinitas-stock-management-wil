import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ToastAndroid,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {MaterialCommunityIcons, Ionicons,} from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";

const roles = [
  {
    id: 1,
    title: "Administrator",
    icon: "shield-account",
    color: "#1976D2",
    description:
      "Full access to all modules, users, inventory, quotations and reports.",
  },
  {
    id: 2,
    title: "Sales Representative",
    icon: "account-tie",
    color: "#43A047",
    description:
      "Create quotations, manage customers and view inventory availability.",
  },
  {
    id: 3,
    title: "Inventory Clerk",
    icon: "clipboard-list",
    color: "#FB8C00",
    description:
      "Manage stock, capture inventory items and perform stock updates.",
  },
  {
    id: 4,
    title: "Manager",
    icon: "account-supervisor",
    color: "#8E24AA",
    description:
      "Approve quotations, monitor reports and oversee warehouse operations.",
  },
];

export default function RolesScreen({ navigation }) {
  const handleFeatureUnavailable = () => {
    if (Platform.OS === "android") {
      ToastAndroid.show("To Be implemented for Task 3", ToastAndroid.SHORT);
    } else {
      Alert.alert("Feature Unavailable", "To Be implemented for Task 3");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}

        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons
              name="arrow-back"
              size={28}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          <Text style={styles.title}>
            User Roles
          </Text>

          <View style={{ width: 28 }} />
        </View>

        <Text style={styles.subtitle}>
          System Roles & Permissions
        </Text>

        {roles.map((role) => (
          <View
            key={role.id}
            style={styles.roleCard}
          >
            <View style={styles.cardHeader}>

              <View
                style={[
                  styles.iconContainer,
                  {
                    backgroundColor: role.color,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={role.icon}
                  size={30}
                  color="#FFFFFF"
                />
              </View>

              <Text style={styles.roleTitle}>
                {role.title}
              </Text>

            </View>

            <Text style={styles.description}>
              {role.description}
            </Text>

            <TouchableOpacity
              style={styles.permissionButton}
              onPress={handleFeatureUnavailable}
            >
              <Text style={styles.permissionText}>
                View Permissions
              </Text>

              <MaterialCommunityIcons
                name="chevron-right"
                size={22}
                color="#FFFFFF"
              />
            </TouchableOpacity>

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
        currentScreen="Roles"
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

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "700",
  },

  subtitle: {
    color: "#AAAAAA",
    fontSize: 16,
    marginBottom: 25,
  },

  roleCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#2F2F2F",
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },

  iconContainer: {
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },

  roleTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "700",
    flex: 1,
  },

  description: {
    color: "#BBBBBB",
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 20,
  },

  permissionButton: {
    backgroundColor: "#2B2B2B",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#3A3A3A",
    height: 52,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  permissionText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginRight: 6,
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