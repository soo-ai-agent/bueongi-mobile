import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  section: { gap: spacing(3) },
  title: { color: colors.text, fontSize: 16, fontWeight: "800" },
  desc: { color: colors.textDim, fontSize: 14 },
  list: { gap: spacing(2) },
  row: {
    flexDirection: "row", alignItems: "center", gap: spacing(2), backgroundColor: colors.panel,
    borderWidth: 1, borderColor: colors.panelSoft, borderRadius: radius.md, paddingLeft: spacing(2),
    paddingRight: spacing(2), paddingVertical: spacing(2)
  },
  rowPressed: { opacity: 0.85 },
  iconButton: {
    width: 40, height: 40, borderRadius: radius.full, alignItems: "center",
    justifyContent: "center", backgroundColor: colors.bgElevated
  },
  icon: { fontSize: 20 },
  body: { flex: 1, minWidth: 0, paddingVertical: spacing(1) },
  label: { color: colors.text, fontSize: 15, fontWeight: "600" },
  value: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  clearButton: {
    width: 36, height: 36, borderRadius: radius.full, alignItems: "center", justifyContent: "center"
  },
  clearIcon: { color: colors.textDim, fontSize: 16 },
  chevron: {
    color: colors.textMuted, fontSize: 20, paddingHorizontal: spacing(2)
  },
  form: {
    backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.md, padding: spacing(3), marginTop: spacing(1), gap: spacing(3)
  },
  iconPresets: { flexDirection: "row", flexWrap: "wrap", gap: spacing(2) },
  iconPreset: {
    width: 40, height: 40, borderRadius: radius.full, alignItems: "center",
    justifyContent: "center", backgroundColor: colors.panel
  },
  iconPresetSelected: { borderWidth: 2, borderColor: colors.primary },
  iconPresetText: { fontSize: 18 },
  formInputs: { flexDirection: "row", gap: spacing(2) },
  input: {
    backgroundColor: colors.panel, borderRadius: radius.sm, paddingHorizontal: spacing(3),
    paddingVertical: spacing(2), color: colors.text, fontSize: 15
  },
  iconInput: { width: 72, textAlign: "center" },
  labelInput: { flex: 1 },
  formActions: { flexDirection: "row", justifyContent: "flex-end", gap: spacing(2) },
  formButton: {
    paddingHorizontal: spacing(4), paddingVertical: spacing(2), borderRadius: radius.sm,
    alignItems: "center", justifyContent: "center"
  },
  formButtonDanger: { backgroundColor: colors.panel, marginRight: "auto" },
  formButtonDangerText: { color: colors.danger, fontWeight: "700", fontSize: 14 },
  formButtonSecondary: { backgroundColor: colors.panel },
  formButtonSecondaryText: { color: colors.text, fontWeight: "700", fontSize: 14 },
  formButtonPrimary: { backgroundColor: colors.primary },
  formButtonPrimaryText: { color: colors.primaryInk, fontWeight: "700", fontSize: 14 },
  addButton: {
    borderWidth: 1, borderColor: colors.panelSoft, borderStyle: "dashed", borderRadius: radius.md,
    paddingVertical: spacing(3), alignItems: "center"
  },
  addButtonText: { color: colors.blue, fontWeight: "700", fontSize: 14 },
});
