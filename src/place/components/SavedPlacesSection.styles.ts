import { StyleSheet } from "react-native";
import { colors, fontSize, PRESSED_OPACITY, radius, spacing, TOUCH_TARGET } from "../../common/lib/theme";

export const ROW_ICON_SIZE: number = 20;

export const styles = StyleSheet.create({
  section: { gap: spacing(4) },
  title: { color: colors.text, fontSize: fontSize.title, lineHeight: 30, fontWeight: "700" },
  description: { color: colors.textDim, fontSize: 14, lineHeight: 21 },
  list: { gap: spacing(2) },
  row: {
    flexDirection: "row", alignItems: "center", gap: spacing(3), minHeight: 64, backgroundColor: colors.bgElevated,
    borderRadius: radius.md, paddingLeft: spacing(3), paddingRight: spacing(2), paddingVertical: spacing(2)
  },
  rowPressed: { opacity: PRESSED_OPACITY },
  iconButton: {
    width: TOUCH_TARGET, height: TOUCH_TARGET, borderRadius: radius.full, alignItems: "center",
    justifyContent: "center", backgroundColor: colors.panel
  },
  icon: { fontSize: fontSize.subtitle },
  body: { flex: 1, minWidth: 0, minHeight: TOUCH_TARGET, justifyContent: "center" },
  label: { color: colors.text, fontSize: fontSize.label, fontWeight: "600" },
  value: { color: colors.textDim, fontSize: fontSize.small },
  clearButton: {
    width: TOUCH_TARGET, height: TOUCH_TARGET, borderRadius: radius.sm, alignItems: "center",
    justifyContent: "center"
  },
  chevron: { width: TOUCH_TARGET, height: TOUCH_TARGET, alignItems: "center", justifyContent: "center" },
  addButton: {
    height: 52, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing(2),
    borderWidth: 1, borderColor: colors.outline, borderStyle: "dashed", borderRadius: radius.md
  },
  addButtonText: { color: colors.textDim, fontWeight: "600", fontSize: fontSize.label },
  unreadable: { gap: spacing(3) },
});
