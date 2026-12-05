import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../lib/theme";

export const TAB_BAR_HEIGHT: number = 54 + spacing(1) * 2;

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    safe: {
      position: "absolute", right: 0, bottom: 0, left: 0, backgroundColor: colors.bgElevated
    },
    bar: {
      flexDirection: "row", paddingVertical: spacing(1), paddingHorizontal: spacing(2),
      backgroundColor: colors.bgElevated, borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.panelSoft
    },
    item: {
      flex: 1, height: 54, alignItems: "center", justifyContent: "center", gap: spacing(1),
      borderRadius: radius.md
    },
    itemActive: { backgroundColor: "rgba(16,185,129,0.14)" },
    icon: { fontSize: 20 },
    iconActive: { color: colors.primary, fontSize: 20 },
    label: { color: colors.textDim, fontSize: 11, fontWeight: "600" },
    labelActive: { color: colors.primary, fontSize: 11, fontWeight: "700" },
    pressed: { opacity: 0.85 },
  });
}
