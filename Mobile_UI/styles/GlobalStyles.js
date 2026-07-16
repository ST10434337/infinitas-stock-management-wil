import { StyleSheet } from "react-native";
import Colors from "./Colors";

export default StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 20,
  },

  title: {
    color: Colors.white,
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
  },

  subtitle: {
    color: Colors.secondaryText,
    fontSize: 18,
    marginBottom: 15,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
  },

  cardTitle: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: "600",
  },

  cardValue: {
    color: Colors.primary,
    fontSize: 30,
    fontWeight: "bold",
    marginTop: 10,
  },
});