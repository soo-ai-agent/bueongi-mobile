import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../../shared/lib/theme";

export const styles = StyleSheet.create({
  section: { gap: spacing(3) },
  title: { color: colors.text, fontSize: 16, fontWeight: "800" },
  desc: { color: colors.textDim, fontSize: 14 },
  list: { gap: spacing(2) },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(3),
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.md,
    paddingLeft: spacing(4),
    paddingRight: spacing(2),
    paddingVertical: spacing(3),
  },
  rowPressed: { opacity: 0.85 },
  icon: { fontSize: 20 },
  body: { flex: 1, minWidth: 0 },
  label: { color: colors.text, fontSize: 15, fontWeight: "600" },
  value: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  clearButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  clearIcon: { color: colors.textDim, fontSize: 16 },
  chevron: {
    color: colors.textMuted,
    fontSize: 20,
    paddingHorizontal: spacing(2),
  },
});
