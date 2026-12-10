import { StyleSheet } from "react-native";
import { BackIconSize } from "../enums/backButton";
import { radius, TOUCH_TARGET } from "../lib/theme";

export const BACK_ICON_SIZES: Record<BackIconSize, number> = {
  [BackIconSize.PLAIN]: 24,
  [BackIconSize.ON_MAP]: 22,
};

export const styles = StyleSheet.create({
  button: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: radius.small,
    alignItems: "center",
    justifyContent: "center",
  },
});
