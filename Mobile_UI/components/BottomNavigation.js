import React from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenOrder } from "../navigation/ScreenOrder";
import { canOpen, useRole } from "../src/access";

export default function BottomNavigation({
  navigation,
  currentScreen,
  overlay = true,
}) {

  const insets = useSafeAreaInsets() || { top: 0, right: 0, bottom: 0, left: 0 };

  // Previous and next only step through the pages this role may open
  const role = useRole();
  const pages = ScreenOrder.filter((page) => canOpen(page, role));

  const currentIndex = pages.indexOf(currentScreen);

  const goPrevious = () => {
    if (currentIndex > 0) {
      navigation.navigate(pages[currentIndex - 1]);
    }
  };

  const goNext = () => {
    if (currentIndex < pages.length - 1) {
      navigation.navigate(pages[currentIndex + 1]);
    }
  };

  return (
    <View
      style={[
        styles.container,
        !overlay && styles.inFlow,
        {
          paddingBottom: insets.bottom + 10,
        },
      ]}
    >
      {/* Previous */}

      <TouchableOpacity
        onPress={goPrevious}
        disabled={currentIndex === 0}
      >
        <MaterialCommunityIcons
          name="chevron-left"
          size={40}
          color={currentIndex === 0 ? "#555555" : "#FFFFFF"}
        />
      </TouchableOpacity>

      {/* Page Dots */}

      <View style={styles.dots}>
        {pages.map((page, index) => (
          <View
            key={page}
            style={[
              styles.dot,
              index === currentIndex && styles.activeDot,
            ]}
          />
        ))}
      </View>

      {/* Next */}

      <TouchableOpacity
        onPress={goNext}
        disabled={currentIndex === pages.length - 1}
      >
        <MaterialCommunityIcons
          name="chevron-right"
          size={40}
          color={
            currentIndex === pages.length - 1
              ? "#555555"
              : "#FFFFFF"
          }
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({

  // Screens with a scrolling body can reserve the footer's actual height instead of overlapping it.
  inFlow: {
    position: "relative",
  },

  container: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,

    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    backgroundColor: "#111111",

    paddingHorizontal: 25,
    paddingTop: 14,

    borderTopWidth: 0,

    elevation: 12,
  },

  dots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#666666",
    marginHorizontal: 4,
  },

  activeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#D32F2F",
  },

});
