import { StyleSheet, type TextStyle, type ViewStyle } from "react-native";
import { ButtonVariant } from "../enums/button";
import { colors, fontSize, PRESSED_OPACITY, radius, spacing } from "../lib/theme";

export const BUTTON_ICON_SIZE: number = 20;

export const styles = StyleSheet.create({
  base: {
    width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing(2),
    borderRadius: radius.md, paddingHorizontal: spacing(4)
  },
  accent: { height: 56, backgroundColor: colors.primary },
  accentText: { color: colors.primaryInk, fontSize: fontSize.button, fontWeight: "700" },
  secondary: { height: 52, borderWidth: 1.5, borderColor: colors.outline },
  secondaryText: { color: colors.text, fontSize: fontSize.label, fontWeight: "600" },
  danger: { height: 60, backgroundColor: colors.danger },
  dangerText: { color: colors.white, fontSize: fontSize.heading, fontWeight: "800" },
  text: { height: 48 },
  textText: { color: colors.textDim, fontSize: fontSize.label, fontWeight: "600" },
  pressed: { opacity: PRESSED_OPACITY },
  disabled: { opacity: 0.5 },
});

export interface ButtonVariantStyle {
  container: ViewStyle;
  text: TextStyle;
  iconColor: string;
}

export const VARIANT_STYLES: Record<ButtonVariant, ButtonVariantStyle> = {
  [ButtonVariant.ACCENT]: { container: styles.accent, text: styles.accentText, iconColor: colors.primaryInk },
  [ButtonVariant.SECONDARY]: { container: styles.secondary, text: styles.secondaryText, iconColor: colors.text },
  [ButtonVariant.DANGER]: { container: styles.danger, text: styles.dangerText, iconColor: colors.white },
  [ButtonVariant.TEXT]: { container: styles.text, text: styles.textText, iconColor: colors.textDim },
};
