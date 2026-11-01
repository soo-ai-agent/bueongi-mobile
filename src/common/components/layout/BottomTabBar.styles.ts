import { StyleSheet } from "react-native";
import { fontSize, colors, radius, spacing } from "../../lib/theme";

export const TAB_BAR_HEIGHT: number = 54 + spacing(1) * 2;

export const styles = StyleSheet.create({
  safe: {
    position: "absolute", right: 0, bottom: 0, left: 0, backgroundColor: colors.bgElevated
  },
  bar: {
    flexDirection: "row", paddingVertical: spacing(1), paddingHorizontal: spacing(2),
    backgroundColor: colors.bgElevated, borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border
  },
  item: {
    flex: 1, height: 54, alignItems: "center", justifyContent: "center", gap: spacing(1),
    borderRadius: radius.md
  },
  itemActive: { backgroundColor: colors.primaryTint },
  label: { color: colors.textDim, fontSize: fontSize.caption, fontWeight: "600" },
  labelActive: { color: colors.primary, fontSize: fontSize.caption, fontWeight: "700" },
  pressed: { opacity: 0.85 },
});
