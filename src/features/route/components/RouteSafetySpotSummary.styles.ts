import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../../shared/lib/theme";

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.lg,
    padding: spacing(4),
    gap: spacing(3),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { color: colors.text, fontSize: 16, fontWeight: "800" },
  total: { color: colors.textDim, fontSize: 14 },
  grid: { flexDirection: "row", gap: spacing(2) },
  cell: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.6)",
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.md,
    paddingVertical: spacing(3),
    alignItems: "center",
    gap: 2,
  },
  count: { color: colors.text, fontSize: 18, fontWeight: "800" },
  label: { color: colors.textDim, fontSize: 11, fontWeight: "600" },
  note: { color: colors.textDim, fontSize: 12, lineHeight: 18 },
  overlap: { color: "#cbd5e1", fontSize: 12, lineHeight: 18 },
  provenance: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 16,
    borderTopWidth: 1,
    borderTopColor: colors.panelSoft,
    paddingTop: spacing(2),
  },
});
