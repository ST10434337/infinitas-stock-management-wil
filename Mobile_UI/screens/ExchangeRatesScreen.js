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

import { getLatestExchangeRate,getDatedExchangeRate } from "../src/exchange/exchangeApi";

const getInfo = async (from) => {
  const response = await getLatestExchangeRate(from.toLowerCase());
  const rate = response.data[from.toLowerCase()].zar ?? 0;
  const date = response.data.date;

  // Previous Days Rates
  const temp = new Date(date);
  temp.setDate(temp.getDate() - 1);
  const prevDate = temp.toISOString().split("T")[0];


  const oldRateRespose = await getDatedExchangeRate(prevDate,from.toLowerCase());
  const oldRate = oldRateRespose.data[from.toLowerCase()].zar ?? 0;

  let color = "#e68506";
  let trend = "Error";
  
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
      color = "#e68506";
      trend = "Error";
  }

 return {rate, date, color, trend};
}

export default function ExchangeRatesScreen({ navigation }) {

const [exchangeRates, setExchangeRates] = useState([]);

  useEffect(() => {
    async function loadRates() {
      const rates = [
        {
          id: 1,
          currency: "US Dollar",
          code: "USD",
          date: (await getInfo("usd")).date,
          rate: (await getInfo("usd")).rate,
          trend: (await getInfo("usd")).trend,
          color: (await getInfo("usd")).color,
        },
        {
          id: 2,
          currency: "Euro",
          code: "EUR",
          date: (await getInfo("eur")).date,
          rate: (await getInfo("eur")).rate,
          trend: (await getInfo("eur")).trend,
          color: (await getInfo("eur")).color,
        },
        {
          id: 3,
          currency: "British Pound",
          code: "GBP",
          date: (await getInfo("gbp")).date,
          rate: (await getInfo("gbp")).rate,
          trend: (await getInfo("gbp")).trend,
          color: (await getInfo("gbp")).color,
        },
        {
          id: 4,
          currency: "Japanese Yen",
          code: "JPY",
          date: (await getInfo("jpy")).date,
          rate: (await getInfo("jpy")).rate,
          trend: (await getInfo("jpy")).trend,
          color: (await getInfo("jpy")).color,
        }
        ];

      setExchangeRates(rates);
    }

    loadRates();
  }, []);


  return (

    <SafeAreaView style={styles.container}>

  <View style={{ flex: 1 }}>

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

        {exchangeRates.map((item) => (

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
              R {item.rate}
            </Text>
            <Text style={styles.label}>
              updated: {item.date}
            </Text>

          </View>

        ))}

        <BottomNavigation
            navigation={navigation}
            currentScreen="Exchange Rates"
        />

       </ScrollView>

    <BottomNavigation
      navigation={navigation}
      currentScreen="Exchange Rates"
    />

  </View>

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