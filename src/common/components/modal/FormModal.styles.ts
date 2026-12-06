import { StyleSheet } from "react-native";
import { colors, fontSize, PRESSED_OPACITY, radius, spacing } from "../../lib/theme";

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1, backgroundColor: colors.scrim, alignItems: "center",
    justifyContent: "center", padding: spacing(5)
  },
  dialog: {
    width: "100%", maxWidth: 360, backgroundColor: colors.sheet, borderRadius: radius.xl, padding: spacing(6),
    shadowColor: colors.shadow, shadowOpacity: 0.6, shadowRadius: 40, shadowOffset: { width: 0, height: 16 },
    elevation: 24
  },
  title: { color: colors.text, fontSize: fontSize.title, fontWeight: "700" },
  body: { marginTop: spacing(4), gap: spacing(3) },
  actions: { flexDirection: "row", gap: 10, marginTop: spacing(6) },
  cancelButton: {
    flex: 1, height: 52, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.outline,
    alignItems: "center", justifyContent: "center"
  },
  cancelText: { color: colors.text, fontSize: fontSize.label, fontWeight: "600" },
  submitButton: {
    flex: 1, height: 52, borderRadius: radius.md, backgroundColor: colors.primary,
    alignItems: "center", justifyContent: "center"
  },
  submitText: { color: colors.primaryInk, fontSize: fontSize.label, fontWeight: "700" },
  pressed: { opacity: PRESSED_OPACITY },
});
