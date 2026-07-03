import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Colors from "../styles/Colors";

export default function UserManagementScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Control User Privileges</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    color: Colors.white,
    fontSize: 28,
    fontWeight: "bold",
  },
});