import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    form: {
      backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.panelSoft,
      borderRadius: radius.md, padding: spacing(3), marginTop: spacing(1), gap: spacing(3)
    },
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
  });
}
