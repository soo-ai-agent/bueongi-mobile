import { StyleSheet } from "react-native";
import { colors, font, fontSize, PRESSED_OPACITY, radius, spacing, TOUCH_TARGET } from "../../lib/theme";

export const BACK_ICON_SIZE: number = 24;

export const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing(3),
    paddingVertical: spacing(2),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { color: colors.text, fontSize: fontSize.heading, ...font.bold },
  pressed: { opacity: PRESSED_OPACITY },
});
