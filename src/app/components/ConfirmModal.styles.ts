import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1, backgroundColor: "rgba(15, 23, 42, 0.7)", alignItems: "center",
    justifyContent: "center", padding: spacing(6)
  },
  dialog: {
    width: "100%", maxWidth: 320, backgroundColor: colors.bgElevated, borderWidth: 1,
    borderColor: colors.panelSoft, borderRadius: 28, padding: spacing(6)
  },
  icon: {
    alignSelf: "center", width: 56, height: 56, borderRadius: radius.full,
    backgroundColor: "rgba(16, 185, 129, 0.12)", borderWidth: 1,
    borderColor: "rgba(16, 185, 129, 0.35)", alignItems: "center", justifyContent: "center",
    marginBottom: spacing(4)
  },
  iconText: { fontSize: 26 },
  title: {
    color: colors.text, fontSize: 19, fontWeight: "700", textAlign: "center"
  },
  body: {
    marginTop: spacing(3), color: colors.textDim, fontSize: 14, lineHeight: 21,
    textAlign: "center"
  },
  actions: { flexDirection: "row", gap: spacing(3), marginTop: spacing(6) },
  cancelButton: {
    flex: 1, height: 52, borderRadius: radius.md, backgroundColor: colors.panel,
    alignItems: "center", justifyContent: "center"
  },
  cancelText: { color: colors.text, fontSize: 15, fontWeight: "700" },
  confirmButton: {
    flex: 1, height: 52, borderRadius: radius.md, backgroundColor: colors.primary,
    alignItems: "center", justifyContent: "center"
  },
  confirmButtonDanger: { backgroundColor: colors.danger },
  confirmText: { color: colors.primaryInk, fontSize: 15, fontWeight: "700" },
  confirmTextDanger: { color: colors.text },
  pressed: { opacity: 0.85 },
});
