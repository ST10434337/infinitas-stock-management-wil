import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function BottomNavigation({
  onPrevious,
  onNext,
  page = 1,
  totalPages = 9,
}) {

  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom: insets.bottom + 12,
        },
      ]}
    >
      <TouchableOpacity onPress={onPrevious}>
        <MaterialCommunityIcons
          name="chevron-left"
          size={40}
          color="white"
        />
      </TouchableOpacity>

      <View style={styles.dots}>
        {Array.from({ length: totalPages }).map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index + 1 === page && styles.activeDot,
            ]}
          />
        ))}
      </View>

      <TouchableOpacity onPress={onNext}>
        <MaterialCommunityIcons
          name="chevron-right"
          size={40}
          color="white"
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    borderTopWidth: 1,
    borderTopColor: "#2B2B2B",

    paddingTop: 18,
    paddingHorizontal: 25,

    backgroundColor: "#111111",
  },

  dots: {
    flexDirection: "row",
    alignItems: "center",
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#666",
    marginHorizontal: 4,
  },

  activeDot: {
    backgroundColor: "#D32F2F",
  },

});