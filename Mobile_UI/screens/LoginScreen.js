import React, { useState } from "react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../src/firebase/firebase";
import { createUser } from "@dataconnect/generated";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
} from "react-native";

const ALLOWED_ROLES = [
  { label: "Sales Representative", value: "SALES_REP" },
  { label: "Inventory Clerk", value: "INVENTORY_CLERK" },
  { label: "Supplier Coordinator", value: "SUPPLIER_COORDINATOR" },
];

// Firebase signs a new account in before its profile is saved, so App.js waits for this before checking the profile
let pendingRegistration = Promise.resolve();
export const registrationSettled = () => pendingRegistration;

export default function LoginScreen({ navigation }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [selectedRole, setSelectedRole] = useState("SALES_REP");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleAuth = async () => {
    if (!email || !password) {
      alert("Please enter your email and password.");
      return;
    }

    if (isSignUp) {
      if (!firstName || !lastName) {
        alert("Please enter your first name and last name.");
        return;
      }

      let settleRegistration;
      pendingRegistration = new Promise((resolve) => { settleRegistration = resolve; });
      try {
        setLoading(true);
        const userCred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

        await createUser({
          id: userCred.user.uid,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          username: username.trim() || null,
          email: email.trim(),
          role: selectedRole,
        });
      } catch (error) {
        console.error(error);
        alert(error.message || "Failed to create profile. Please try again.");
      } finally {
        settleRegistration();
        setLoading(false);
      }
    } else {
      try {
        setLoading(true);

        await signInWithEmailAndPassword(
            auth,
            email.trim(),
            password
        );
      } catch (error) {
        alert("Login failed. Please check your email and password.");
      } finally {
        setLoading(false);
      }
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      
      <StatusBar
        barStyle="light-content"
        backgroundColor="#111111"
      />

      {/* Edge-to-edge Android no longer resizes the screen for the keyboard, so padding lifts the form above it */}
      <KeyboardAvoidingView style={styles.keyboardArea} behavior="padding">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        // Lets the first tap on Show password or the submit button work while the keyboard is open
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          {/* Toggle Buttons */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, !isSignUp && styles.activeTab]}
              onPress={() => setIsSignUp(false)}
            >
              <Text style={[styles.tabText, !isSignUp && styles.activeTabText]}>
                Sign In
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, isSignUp && styles.activeTab]}
              onPress={() => setIsSignUp(true)}
            >
              <Text style={[styles.tabText, isSignUp && styles.activeTabText]}>
                Create Profile
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>
            {isSignUp ? "Create Profile" : "Sign In"}
          </Text>

          <Text style={styles.subtitle}>
            {isSignUp ? "Register your user profile" : "Access your Supply Chain Management System"}
          </Text>

          {isSignUp && (
            <>
              <Text style={styles.label}>First Name *</Text>
              <TextInput
                style={styles.input}
                value={firstName}
                onChangeText={setFirstName}
                placeholder="First Name"
                placeholderTextColor="#888"
              />

              <Text style={styles.label}>Last Name *</Text>
              <TextInput
                style={styles.input}
                value={lastName}
                onChangeText={setLastName}
                placeholder="Last Name"
                placeholderTextColor="#888"
              />

              <Text style={styles.label}>Username (Optional)</Text>
              <TextInput
                style={styles.input}
                value={username}
                onChangeText={setUsername}
                placeholder="Username"
                placeholderTextColor="#888"
                autoCapitalize="none"
              />

              <Text style={styles.label}>Select Role *</Text>
              <View style={styles.rolesRow}>
                {ALLOWED_ROLES.map((r) => (
                  <TouchableOpacity
                    key={r.value}
                    style={[
                      styles.roleChip,
                      selectedRole === r.value && styles.selectedRoleChip,
                    ]}
                    onPress={() => setSelectedRole(r.value)}
                  >
                    <Text
                      style={[
                        styles.roleChipText,
                        selectedRole === r.value && styles.selectedRoleChipText,
                      ]}
                    >
                      {r.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {/* Email */}
          <Text style={styles.label}>
            Email Address *
          </Text>

          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Email Address"
            placeholderTextColor="#888"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          {/* Password */}
          <View style={styles.passwordHeader}>
            <Text style={styles.label}>
              Password *
            </Text>
          </View>

          <TextInput
            style={[styles.input, styles.passwordInput]}
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor="#888"
            secureTextEntry={!showPassword}
          />

          {/* Shows or hides the typed password without changing it */}
          <TouchableOpacity
            style={styles.showPasswordRow}
            accessibilityRole="checkbox"
            accessibilityLabel="Show password"
            accessibilityState={{ checked: showPassword }}
            onPress={() => setShowPassword((shown) => !shown)}
          >
            <MaterialCommunityIcons
              name={showPassword ? "checkbox-marked" : "checkbox-blank-outline"}
              size={24}
              color={showPassword ? "#D32F2F" : "#888888"}
            />
            <Text style={styles.showPasswordText}>Show password</Text>
          </TouchableOpacity>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleAuth}
            disabled={loading}
          >
            <Text style={styles.loginButtonText}>
              {loading ? "Processing..." : isSignUp ? "Create Profile" : "Sign In"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#111111",
  },

  keyboardArea: {
    flex: 1,
  },

  // Centred while it fits, scrollable once the keyboard or larger text makes it taller than the screen
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },

  card: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 24,
    borderWidth: 1,
    borderColor: "#2F2F2F",
  },

  title: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "700",
  },

  subtitle: {
    color: "#9E9E9E",
    marginTop: 8,
    marginBottom: 30,
    fontSize: 15,
  },

  label: {
    color: "#FFFFFF",
    fontWeight: "600",
    marginBottom: 8,
  },

  input: {
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#333",
    backgroundColor: "#181818",
    color: "#FFFFFF",
    paddingHorizontal: 18,
    fontSize: 16,
    marginBottom: 20,
  },

  passwordInput: {
    marginBottom: 8,
  },

  showPasswordRow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    minHeight: 48,
    marginBottom: 12,
  },

  showPasswordText: {
    color: "#FFFFFF",
    fontSize: 15,
    marginLeft: 10,
  },

  passwordHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  forgot: {
    color: "#D32F2F",
    fontWeight: "600",
  },

  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
  },

  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#181818",
    borderRadius: 12,
    marginBottom: 20,
    padding: 4,
  },

  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },

  activeTab: {
    backgroundColor: "#D32F2F",
  },

  tabText: {
    color: "#888888",
    fontWeight: "600",
    fontSize: 14,
  },

  activeTabText: {
    color: "#FFFFFF",
  },

  rolesRow: {
    marginBottom: 18,
  },

  roleChip: {
    backgroundColor: "#181818",
    borderColor: "#333333",
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 8,
  },

  selectedRoleChip: {
    backgroundColor: "#1565C0",
    borderColor: "#1E88E5",
  },

  roleChipText: {
    color: "#AAAAAA",
    fontSize: 13,
    fontWeight: "600",
  },

  selectedRoleChipText: {
    color: "#FFFFFF",
  },

  loginButton: {
    backgroundColor: "#D32F2F",
    height: 58,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },

  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },

  demoCard: {
    marginTop: 24,
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: "#2F2F2F",
  },

  demoTitle: {
    color: "#888",
    fontWeight: "700",
    marginBottom: 15,
    fontSize: 13,
    letterSpacing: 1,
  },

  demoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  demoBox: {
    width: "48%",
    backgroundColor: "#181818",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#333",
  },

  demoRole: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },

  demoUser: {
    color: "#AAAAAA",
    marginTop: 4,
    fontSize: 13,
  },

});