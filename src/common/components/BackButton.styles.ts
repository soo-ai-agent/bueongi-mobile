import { StyleSheet } from "react-native";
import { radius, TOUCH_TARGET } from "../lib/theme";

export const styles = StyleSheet.create({
  button: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: radius.small,
    alignItems: "center",
    justifyContent: "center",
  },
});
