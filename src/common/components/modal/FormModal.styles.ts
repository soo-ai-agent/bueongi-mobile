import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    backdrop: {
      flex: 1, backgroundColor: "rgba(15, 23, 42, 0.7)", alignItems: "center",
      justifyContent: "center", padding: spacing(6)
    },
    dialog: {
      width: "100%", maxWidth: 360, backgroundColor: colors.bgElevated, borderWidth: 1,
      borderColor: colors.panelSoft, borderRadius: 28, padding: spacing(6)
    },
    title: { color: colors.text, fontSize: 19, fontWeight: "700" },
    body: { marginTop: spacing(4), gap: spacing(3) },
    actions: { flexDirection: "row", gap: spacing(3), marginTop: spacing(6) },
    cancelButton: {
      flex: 1, height: 52, borderRadius: radius.md, backgroundColor: colors.panel,
      alignItems: "center", justifyContent: "center"
    },
    cancelText: { color: colors.text, fontSize: 15, fontWeight: "700" },
    submitButton: {
      flex: 1, height: 52, borderRadius: radius.md, backgroundColor: colors.primary,
      alignItems: "center", justifyContent: "center"
    },
    submitText: { color: colors.primaryInk, fontSize: 15, fontWeight: "700" },
    pressed: { opacity: 0.85 },
  });
}
