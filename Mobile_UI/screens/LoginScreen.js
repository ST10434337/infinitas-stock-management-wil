import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../src/firebase/firebase";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from "react-native";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (!email || !password) {
      alert("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      navigation.replace("Main");
    } catch (error) {
      alert("Login failed. Please check your email and password.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      
      <StatusBar
        barStyle="light-content"
        backgroundColor="#111111"
      />

      <View style={styles.card}>
        <Text style={styles.title}>
          Sign In
        </Text>

        <Text style={styles.subtitle}>
          Access your Supply Chain Management System
        </Text>

        {/* Email */}

        <Text style={styles.label}>
          Email Address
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
            Password
          </Text>

          <TouchableOpacity>
            <Text style={styles.forgot}>
              Forgot Password?
            </Text>
          </TouchableOpacity>

        </View>

        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          placeholderTextColor="#888"
          secureTextEntry
        />

        {/* Remember Me */}

        <TouchableOpacity style={styles.rememberRow}>

          <View style={styles.checkbox} />

          <Text style={styles.rememberText}>
            Keep me signed in
          </Text>

        </TouchableOpacity>

        {/* Login Button */}

        <TouchableOpacity
          style={styles.loginButton}
          onPress={login}
          disabled={loading}
        >
          <Text style={styles.loginButtonText}>
            Sign In
          </Text>
        </TouchableOpacity>
      </View>

      {/* Demo Accounts */}

      <View style={styles.demoCard}>

        <Text style={styles.demoTitle}>
          DEMO ACCOUNTS
        </Text>

        <View style={styles.demoGrid}>

          <View style={styles.demoBox}>
            <Text style={styles.demoRole}>Administrator</Text>
            <Text style={styles.demoUser}>john.nkosi</Text>
          </View>

          <View style={styles.demoBox}>
            <Text style={styles.demoRole}>Sales Representative</Text>
            <Text style={styles.demoUser}>sarah.johnson</Text>
          </View>

          <View style={styles.demoBox}>
            <Text style={styles.demoRole}>Inventory Clerk</Text>
            <Text style={styles.demoUser}>emily.rodriguez</Text>
          </View>

          <View style={styles.demoBox}>
            <Text style={styles.demoRole}>Manager</Text>
            <Text style={styles.demoUser}>robert.thompson</Text>
          </View>

        </View>

      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#111111",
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

  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: "#666",
    borderRadius: 4,
    marginRight: 10,
  },

  rememberText: {
    color: "#BBBBBB",
    fontSize: 15,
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