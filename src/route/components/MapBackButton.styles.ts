import { StyleSheet } from "react-native";
import { PRESSED_OPACITY, radius, TOUCH_TARGET } from "../../common/lib/theme";

export const BACK_ICON_SIZE: number = 22;

export const styles = StyleSheet.create({
  button: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: radius.small,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: PRESSED_OPACITY },
});
