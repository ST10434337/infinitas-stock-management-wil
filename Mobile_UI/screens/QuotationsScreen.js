import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";


const quotations = [
  {
    id: "1",
    quoteNumber: "QUO-2026-001",
    hospital: "Groote Schuur Hospital",
    issued: "28 May 2026",
    validUntil: "28 Jun 2026",
    status: "Accepted",
    amount: "R285 278",
    salesRep: "Sarah Johnson",
  },
  {
    id: "2",
    quoteNumber: "QUO-2026-002",
    hospital: "Inkosi Albert Luthuli Hospital",
    issued: "01 Jun 2026",
    validUntil: "01 Jul 2026",
    status: "Sent",
    amount: "R836 200",
    salesRep: "David Martinez",
  },
  {
    id: "3",
    quoteNumber: "QUO-2026-003",
    hospital: "Steve Biko Academic Hospital",
    issued: "03 Jun 2026",
    validUntil: "03 Jul 2026",
    status: "Draft",
    amount: "R408 963",
    salesRep: "Michael Chen",
  },
  {
    id: "4",
    quoteNumber: "QUO-2026-004",
    hospital: "Tygerberg Hospital",
    issued: "20 May 2026",
    validUntil: "20 Jun 2026",
    status: "Rejected",
    amount: "R342 250",
    salesRep: "Sarah Johnson",
  },
];

export default function QuotationsScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);

    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Accepted":
        return "#22C55E";

      case "Sent":
        return "#3B82F6";

      case "Draft":
        return "#F59E0B";

      case "Rejected":
        return "#EF4444";

      default:
        return "#6B7280";
    }
  };

  const renderQuotation = ({ item }) => (
    <View style={styles.quoteCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.quoteNumber}>
          {item.quoteNumber}
        </Text>

        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: getStatusColor(item.status),
            },
          ]}
        >
          <Text style={styles.statusText}>
            {item.status}
          </Text>
        </View>
      </View>

      <Text style={styles.hospital}>
        {item.hospital}
      </Text>

      <View style={styles.infoRow}>
        <Ionicons
          name="calendar-outline"
          size={18}
          color="#AAAAAA"
        />

        <Text style={styles.infoText}>
          Issued: {item.issued}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons
          name="time-outline"
          size={18}
          color="#AAAAAA"
        />

        <Text style={styles.infoText}>
          Valid Until: {item.validUntil}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons
          name="person-outline"
          size={18}
          color="#AAAAAA"
        />

        <Text style={styles.infoText}>
          {item.salesRep}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons
          name="cash-outline"
          size={18}
          color="#22C55E"
        />

        <Text style={styles.totalText}>
          {item.amount}
        </Text>
      </View>

      <View style={styles.divider} />

      

      <TouchableOpacity
    style={styles.viewButton}
    onPress={() =>
        navigation.navigate("View Quotation", {
            quotation: item,
        })
    }
>
    <Ionicons
        name="document-text-outline"
        size={20}
        color="#FFFFFF"
    />

    <Text style={styles.viewButtonText}>
        View Quote
    </Text>

    <Ionicons
        name="arrow-forward"
        size={20}
        color="#FFFFFF"
    />
</TouchableOpacity>

    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        style={styles.container}
        data={quotations}
        keyExtractor={(item) => item.id}
        renderItem={renderQuotation}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#D32F2F"
          />
        }

        ListHeaderComponent={
          <>
                      {/* Header */}

            <View style={styles.header}>

    <Text style={styles.title}>
        Quotations
    </Text>

    <Text style={styles.subtitle}>
        Manage customer quotations
    </Text>

    <TouchableOpacity
        style={styles.addQuotationButton}
        onPress={() => navigation.navigate("Create Quotation")}
    >

        <Ionicons
            name="add-circle-outline"
            size={22}
            color="#FFFFFF"
        />

        <Text style={styles.addQuotationText}>
            Add New Quote
        </Text>

    </TouchableOpacity>

</View>

            {/* Dashboard Cards */}

            <View style={styles.statCard}>

              <Ionicons
                name="document-text-outline"
                size={28}
                color="#3B82F6"
              />

              <Text style={styles.statTitle}>
                Active Quotations
              </Text>

              <Text style={styles.statValue}>
                4
              </Text>

              <Text style={styles.statSubtitle}>
                Draft • Sent • Accepted
              </Text>

            </View>

            <View style={styles.statCard}>

              <Ionicons
                name="cash-outline"
                size={28}
                color="#22C55E"
              />

              <Text style={styles.statTitle}>
                Quotation Value
              </Text>

              <Text style={styles.statValueGreen}>
                R1 872 691
              </Text>

              <Text style={styles.statSubtitle}>
                Total Active Quotations
              </Text>

            </View>

            <View style={styles.statCard}>

              <Ionicons
                name="checkmark-done-outline"
                size={28}
                color="#A855F7"
              />

              <Text style={styles.statTitle}>
                Accepted
              </Text>

              <Text style={styles.statValue}>
                1
              </Text>

              <Text style={styles.statSubtitle}>
                Awaiting Order Creation
              </Text>

            </View>

            {/* Search */}

            <View style={styles.searchRow}>

              <Ionicons
                name="search"
                size={22}
                color="#888888"
              />

              <TextInput
                style={styles.searchInput}
                placeholder="Search quotations..."
                placeholderTextColor="#777777"
              />

              <Ionicons
                name="options-outline"
                size={22}
                color="#FFFFFF"
              />

            </View>

            {/* Filter */}

            <TouchableOpacity style={styles.filterRow}>

              <Text style={styles.filterText}>
                All Status
              </Text>

              <Ionicons
                name="chevron-down"
                size={20}
                color="#FFFFFF"
              />

            </TouchableOpacity>

          </>
        }

        contentContainerStyle={{
          padding: 20,
          paddingBottom: 120,
        }}
      />

      

        <BottomNavigation
          navigation={navigation}
          currentScreen="Quotations"
        />

    </View>

  );

}

  const styles = StyleSheet.create({
      container: {
    flex: 1,
    backgroundColor: "#111111",
  },

  /* ---------- Header ---------- */

  header: {
    marginTop: 35,
    marginBottom: 30,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "700",
  },

  subtitle: {
    color: "#9E9E9E",
    fontSize: 16,
    marginTop: 6,
    marginBottom: 22,
  },

  addQuotationButton: {
    backgroundColor: "#18C7FF",
    height: 58,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 5,
  },

  addQuotationText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 10,
  },

  /* ---------- Dashboard Cards ---------- */

  statCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#2F2F2F",
  },

  statTitle: {
    color: "#AAAAAA",
    fontSize: 15,
    marginTop: 14,
  },

  statValue: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "700",
    marginTop: 8,
  },

  statValueGreen: {
    color: "#22C55E",
    fontSize: 34,
    fontWeight: "700",
    marginTop: 8,
  },

  statSubtitle: {
    color: "#888888",
    fontSize: 13,
    marginTop: 8,
  },

  /* ---------- Search ---------- */

  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E1E1E",
    borderRadius: 16,
    height: 58,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#2F2F2F",
    marginBottom: 16,
  },

  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 16,
    marginLeft: 12,
  },

  /* ---------- Filter ---------- */

  filterRow: {
    backgroundColor: "#1E1E1E",
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: "#2F2F2F",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },

  filterText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

  /* ---------- Quote Card ---------- */

  quoteCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#2F2F2F",
    elevation: 3,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },

  quoteNumber: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    flex: 1,
  },

  hospital: {
    color: "#DDDDDD",
    fontSize: 16,
    marginBottom: 16,
    lineHeight: 22,
  },

  statusBadge: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },

  statusText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  infoText: {
    color: "#BBBBBB",
    fontSize: 15,
    marginLeft: 10,
  },

  totalText: {
    color: "#22C55E",
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 10,
  },

  divider: {
    height: 1,
    backgroundColor: "#333333",
    marginVertical: 18,
  },

  viewButton: {
    marginTop: 8,
    height: 54,
    borderRadius: 14,

    backgroundColor: "#2A2A2A",

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",

    paddingHorizontal: 20,
},

viewButtonText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
    marginLeft: 14,
},

  /* ---------- Floating Action Button ---------- */

  fab: {
    position: "absolute",
    right: 24,
    bottom: 30,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#D32F2F",
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },

  

});
          
          
          
        