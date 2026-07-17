import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";

export default function AnalyticsScreen({ navigation }) {

  return (

    <SafeAreaView style={styles.container}>

      <ScrollView showsVerticalScrollIndicator={false}>

        <Text style={styles.title}>
          Analytics
        </Text>

        <Text style={styles.subtitle}>
          Inventory performance overview
        </Text>

        {/* Summary Cards */}

        <View style={styles.card}>

          <MaterialCommunityIcons
            name="package-variant"
            size={40}
            color="#4CAF50"
          />

          <Text style={styles.number}>
            1,248
          </Text>

          <Text style={styles.label}>
            Total Inventory Items
          </Text>

        </View>

        <View style={styles.card}>

          <MaterialCommunityIcons
            name="cash-multiple"
            size={40}
            color="#42A5F5"
          />

          <Text style={styles.number}>
            R 2.85 M
          </Text>

          <Text style={styles.label}>
            Inventory Value
          </Text>

        </View>

        <View style={styles.card}>

          <MaterialCommunityIcons
            name="warehouse"
            size={40}
            color="#FF9800"
          />

          <Text style={styles.number}>
            5
          </Text>

          <Text style={styles.label}>
            Warehouses
          </Text>

        </View>

        {/* Inventory Status */}

        <View style={styles.reportCard}>

          <Text style={styles.sectionTitle}>
            Inventory Status
          </Text>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>In Stock</Text>
            <Text style={styles.rowValue}>92%</Text>
          </View>

          <View style={styles.progressBackground}>
            <View style={[styles.progressFill, { width: "92%", backgroundColor: "#4CAF50" }]} />
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Low Stock</Text>
            <Text style={styles.rowValue}>6%</Text>
          </View>

          <View style={styles.progressBackground}>
            <View style={[styles.progressFill, { width: "6%", backgroundColor: "#FF9800" }]} />
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Out of Stock</Text>
            <Text style={styles.rowValue}>2%</Text>
          </View>

          <View style={styles.progressBackground}>
            <View style={[styles.progressFill, { width: "2%", backgroundColor: "#D32F2F" }]} />
          </View>

        </View>

        {/* Monthly Performance */}

        <View style={styles.reportCard}>

          <Text style={styles.sectionTitle}>
            Monthly Activity
          </Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>
              Products Added
            </Text>

            <Text style={styles.infoValue}>
              86
            </Text>

          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>
              Orders Processed
            </Text>

            <Text style={styles.infoValue}>
              214
            </Text>

          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>
              Shipments Delivered
            </Text>

            <Text style={styles.infoValue}>
              197
            </Text>

          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>
              Inventory Value Growth
            </Text>

            <Text style={styles.infoValueGreen}>
              +12%
            </Text>

          </View>

        </View>

      </ScrollView>

      <BottomNavigation
        navigation={navigation}
        currentScreen="Analytics"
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

  card: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 25,
    alignItems: "center",
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#2F2F2F",
  },

  number: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "700",
    marginTop: 12,
  },

  label: {
    color: "#AAAAAA",
    fontSize: 16,
    marginTop: 8,
  },

  reportCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#2F2F2F",
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    marginBottom: 6,
  },

  rowLabel: {
    color: "#FFFFFF",
    fontSize: 15,
  },

  rowValue: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  progressBackground: {
    height: 10,
    backgroundColor: "#333333",
    borderRadius: 6,
    marginBottom: 14,
    overflow: "hidden",
  },

  progressFill: {
    height: 10,
    borderRadius: 6,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },

  infoLabel: {
    color: "#BBBBBB",
    fontSize: 16,
  },

  infoValue: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  infoValueGreen: {
    color: "#4CAF50",
    fontSize: 16,
    fontWeight: "700",
  },

});