import { StyleSheet } from "react-native";
import { colors, fontSize, radius, spacing } from "../../common/lib/theme";

export const NOTE_ICON_SIZE: number = 16;

export const styles = StyleSheet.create({
  card: { backgroundColor: colors.panelInner, borderRadius: radius.md, padding: spacing(4), gap: spacing(3) },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { color: colors.text, fontSize: fontSize.label, fontWeight: "700" },
  total: { color: colors.textDim, fontSize: fontSize.small },
  grid: { flexDirection: "row", gap: spacing(1) },
  cell: { flex: 1, alignItems: "center", gap: spacing(1) },
  label: { color: colors.textDim, fontSize: fontSize.tiny, fontWeight: "600" },
  note: {
    flexDirection: "row", gap: spacing(2), paddingHorizontal: spacing(3), paddingVertical: spacing(2),
    backgroundColor: colors.panel, borderRadius: radius.sm
  },
  noteText: { flex: 1, color: colors.textSoft, fontSize: fontSize.small, lineHeight: 19 },
  overlap: { color: colors.textSoft, fontSize: fontSize.small, lineHeight: 19 },
  source: {
    color: colors.textMuted, fontSize: fontSize.tiny, lineHeight: 16, borderTopWidth: 1,
    borderTopColor: colors.border, paddingTop: spacing(2)
  },
});
