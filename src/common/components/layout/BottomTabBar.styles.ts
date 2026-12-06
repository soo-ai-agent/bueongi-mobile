import { StyleSheet } from "react-native";
import { colors, fontSize, PRESSED_OPACITY, radius, spacing, TAB_ITEM_HEIGHT } from "../../lib/theme";

export const TAB_ICON_SIZE: number = 22;

export const styles = StyleSheet.create({
  safe: {
    position: "absolute", right: 0, bottom: 0, left: 0, backgroundColor: colors.sheet
  },
  bar: {
    flexDirection: "row", paddingVertical: spacing(1), paddingHorizontal: spacing(2),
    backgroundColor: colors.sheet, borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border
  },
  item: {
    flex: 1, height: TAB_ITEM_HEIGHT, alignItems: "center", justifyContent: "center", gap: spacing(1),
    borderRadius: radius.md
  },
  itemActive: { backgroundColor: colors.primaryTint },
  label: { color: colors.textDim, fontSize: fontSize.tiny, fontWeight: "600" },
  labelActive: { color: colors.primary, fontSize: fontSize.tiny, fontWeight: "700" },
  pressed: { opacity: PRESSED_OPACITY },
});
