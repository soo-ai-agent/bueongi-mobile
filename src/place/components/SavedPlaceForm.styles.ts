import { StyleSheet } from "react-native";
import { colors, fontSize, PRESSED_OPACITY, radius, spacing, TOUCH_TARGET } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  form: {
    backgroundColor: colors.panelInner, borderRadius: radius.md, padding: spacing(4), marginTop: spacing(2),
    gap: spacing(4)
  },
  formActions: { flexDirection: "row", justifyContent: "flex-end", gap: spacing(2) },
  formButton: {
    minHeight: TOUCH_TARGET, paddingHorizontal: spacing(4), borderRadius: radius.sm, alignItems: "center",
    justifyContent: "center"
  },
  formButtonDanger: { marginRight: "auto", backgroundColor: colors.dangerTint },
  formButtonDangerText: { color: colors.dangerText, fontWeight: "700", fontSize: fontSize.body },
  formButtonSecondary: { borderWidth: 1.5, borderColor: colors.outline },
  formButtonSecondaryText: { color: colors.text, fontWeight: "600", fontSize: fontSize.body },
  formButtonPrimary: { backgroundColor: colors.primary },
  formButtonPrimaryText: { color: colors.primaryInk, fontWeight: "700", fontSize: fontSize.body },
  pressed: { opacity: PRESSED_OPACITY },
});
