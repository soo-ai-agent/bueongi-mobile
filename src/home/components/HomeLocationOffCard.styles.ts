import { StyleSheet } from "react-native";
import { colors, fontSize, PRESSED_OPACITY, radius, spacing, TOUCH_TARGET } from "../../common/lib/theme";

export const LOCATION_OFF_ICON_SIZE: number = 20;

export const styles = StyleSheet.create({
  card: {
    gap: spacing(3), marginHorizontal: spacing(4), paddingVertical: 14, paddingHorizontal: spacing(4),
    backgroundColor: colors.bgElevated, borderRadius: radius.md, shadowColor: colors.shadow, shadowOpacity: 0.5,
    shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 8
  },
  head: { flexDirection: "row", alignItems: "flex-start", gap: spacing(3) },
  icon: {
    width: 36, height: 36, borderRadius: radius.full, backgroundColor: colors.panel, alignItems: "center",
    justifyContent: "center"
  },
  body: { flex: 1, minWidth: 0, gap: 2 },
  title: { color: colors.text, fontSize: fontSize.label, lineHeight: 22, fontWeight: "700" },
  description: { color: colors.textDim, fontSize: fontSize.note, lineHeight: 21 },
  settingsButton: {
    height: TOUCH_TARGET, alignItems: "center", justifyContent: "center", borderWidth: 1.5,
    borderColor: colors.primary, borderRadius: radius.sm
  },
  settingsText: { color: colors.primary, fontSize: fontSize.body, fontWeight: "700" },
  pressed: { opacity: PRESSED_OPACITY },
});
