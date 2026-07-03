import React from "react";
import { View, Text } from "react-native";
import GlobalStyles from "../styles/GlobalStyles";

export default function OrdersScreen() {
  return (
    <View style={GlobalStyles.screen}>
      <Text style={GlobalStyles.title}>Orders</Text>
    </View>
  );
}