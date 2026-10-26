import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
} from "react-native";
import { useState, useEffect } from "react";

import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import BottomNavigation from "../components/BottomNavigation";

import { getLatestExchangeRate,getDatedExchangeRate, currencies } from "../src/exchange/exchangeApi";

const getInfo = async (from) => {
  // Cusrrent Days Rates
  const response = await getLatestExchangeRate(from.toLowerCase());
  const rate = response.data[from.toLowerCase()].zar ?? 0;
  const date = response.data.date;

  // Previous Days Date
  const temp = new Date(date);
  temp.setDate(temp.getDate() - 1);
  const prevDate = temp.toISOString().split("T")[0];

  // Previous Days Rates
  const oldRateRespose = await getDatedExchangeRate(prevDate,from.toLowerCase());
  const oldRate = oldRateRespose.data[from.toLowerCase()].zar ?? 0;

  // Trend and Color 
  let color;
  let trend;
  
  switch (true){
    case rate > oldRate:
      color = "#D32F2F";
      trend = "Up";
      break;
    case rate < oldRate:
      color = "#4CAF50";
      trend = "Down";
      break;
    case rate === oldRate:
      color = "#42A5F5";
      trend = "Stable";
      break;
    default: 
      color = "#FF9800";
      trend = "Error";
  }

 return {rate, date, color, trend};
}

export default function ExchangeRatesScreen({ navigation }) {

  // Currencies to be shown
  

const [exchangeRates, setExchangeRates] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    async function loadRates(){
      const rates = await Promise.all(
        currencies.map(async (item, index) =>{
          const info = await getInfo(item.code);

          return {
            id: index + 1,
            currency: item.currency,
            code: item.code,
            date: info.date,
            rate: info.rate,
            trend: info.trend,
            color: info.color
          };
        })
      );

      setExchangeRates(rates);
    }

    loadRates();
  },[]);

  // Search by currency code or name, keeping the currencies in their usual order
  const searchText = searchTerm.trim().toLowerCase();
  const visibleRates = exchangeRates.filter(
    (item) =>
      item.code.toLowerCase().includes(searchText) ||
      item.currency.toLowerCase().includes(searchText)
  );



  // The bottom bar sits directly in the safe area like the other screens, so the system-bar gap isn't added twice
  return (

    <SafeAreaView style={styles.container}>

    <ScrollView
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 120,
      }}
      showsVerticalScrollIndicator={false}
    >

        <Text style={styles.title}>
          Exchange Rates
        </Text>

        <Text style={styles.subtitle}>
          Current exchange rates used for international procurement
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
            placeholder="Search currency..."
            placeholderTextColor="#777777"
            value={searchTerm}
            onChangeText={setSearchTerm}
          />

        </View>

        {/* Summary */}

        <View style={styles.summaryCard}>

          <MaterialCommunityIcons
            name="currency-usd"
            size={45}
            color="#42A5F5"
          />

          <Text style={styles.summaryNumber}>
            {exchangeRates.length}
          </Text>

          <Text style={styles.summaryText}>
            Tracked Currencies
          </Text>

        </View>

        {/* Currency Cards */}

        {/* Only once rates have loaded, as loading and errors are a separate review */}
        {exchangeRates.length > 0 && visibleRates.length === 0 && (
          <Text style={styles.subtitle}>No currencies match your search.</Text>
        )}

        {visibleRates.map((item) => (

          <View
            key={item.id}
            style={styles.card}
          >

            <View style={styles.headerRow}>

              <View>

                <Text style={styles.currency}>
                  {item.currency}
                </Text>

                <Text style={styles.code}>
                  {item.code}
                </Text>

              </View>

              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: item.color },
                ]}
              >

                <Text style={styles.statusText}>
                  {item.trend}
                </Text>

              </View>

            </View>

            <Text style={styles.label}>
              Exchange Rate (ZAR)
            </Text>

            <Text style={styles.rate}>
              R {(item.rate).toFixed(4)}
            </Text>
            <Text style={styles.label}>
              updated: {item.date}
            </Text>

          </View>

        ))}
       </ScrollView>

        <BottomNavigation
          navigation={navigation}
          currentScreen="Exchange Rates"
        />

</SafeAreaView>

  );

}

const styles = StyleSheet.create({

  container: {
  flex: 1,
  backgroundColor: "#111111",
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
    paddingHorizontal: 15,
    height: 55,
    borderWidth: 1,
    borderColor: "#2F2F2F",
    marginBottom: 20,
  },

  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 16,
    marginLeft: 10,
  },

  summaryCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 25,
    alignItems: "center",
    marginBottom: 25,
    borderWidth: 1,
    borderColor: "#2F2F2F",
  },

  summaryNumber: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "700",
    marginTop: 10,
  },

  summaryText: {
    color: "#AAAAAA",
    fontSize: 16,
    marginTop: 8,
  },

  card: {
    backgroundColor: "#1E1E1E",
    borderRadius: 18,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#2F2F2F",
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  currency: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },

  code: {
    color: "#AAAAAA",
    fontSize: 15,
    marginTop: 2,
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

  label: {
    color: "#888888",
    fontSize: 13,
    textTransform: "uppercase",
  },

  rate: {
    color: "#4CAF50",
    fontSize: 28,
    fontWeight: "700",
    marginTop: 8,
  },

});