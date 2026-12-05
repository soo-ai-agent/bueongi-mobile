import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../lib/theme";

export const styles = StyleSheet.create({
  fullWidthBand: {
    backgroundColor: colors.bgElevated, borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.panelSoft, borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md
  },
  labelRow: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: spacing(3), paddingTop: 3,
    paddingBottom: 1
  },
  label: {
    color: colors.textMuted, fontSize: 9, fontWeight: "800", letterSpacing: 0.4
  },
  frame: { alignItems: "center", justifyContent: "center" },
  placeholder: {
    height: 52, marginHorizontal: spacing(3), marginBottom: spacing(1),
    borderStyle: "dashed", borderWidth: StyleSheet.hairlineWidth, borderColor: colors.panelSoft,
    borderRadius: radius.md, alignItems: "center", justifyContent: "center"
  },
  placeholderText: { color: colors.textMuted, fontSize: 12, fontWeight: "600" },
});
