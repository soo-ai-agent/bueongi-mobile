import { StyleSheet } from "react-native";
import { radius } from "../../lib/common/theme";

export const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: "rgba(30,41,59,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  largeButton: {
    width: 48,
    height: 48,
    backgroundColor: "rgba(51,65,85,0.9)",
  },
  text: {
    color: "#e2e8f0",
    fontSize: 28,
    lineHeight: 28,
    fontWeight: "600",
  },
  largeText: {
    fontSize: 30,
    lineHeight: 30,
  },
});
