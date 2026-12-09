import { StyleSheet } from "react-native";
import { colors, font, fontSize, PRESSED_OPACITY, radius, getSpacing, TOUCH_TARGET } from "../../lib/theme";

export const BACK_ICON_SIZE: number = 24;

export const styles = StyleSheet.create({
  header: {
    paddingHorizontal: getSpacing(3),
    paddingVertical: getSpacing(2),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: radius.small,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { color: colors.text, fontSize: fontSize.heading, ...font.bold },
  pressed: { opacity: PRESSED_OPACITY },
});
