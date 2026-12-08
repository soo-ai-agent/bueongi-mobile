import { StyleSheet, type TextStyle, type ViewStyle } from "react-native";
import { ButtonVariant } from "../enums/button";
import { colors, font, fontSize, PRESSED_OPACITY, radius, getSpacing } from "../lib/theme";

export const BUTTON_ICON_SIZE: number = 20;

export const styles = StyleSheet.create({
  base: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: getSpacing(2),
    borderRadius: radius.md,
    paddingHorizontal: getSpacing(4),
  },
  accent: { height: 56, backgroundColor: colors.primary },
  accentText: { color: colors.primaryInk, fontSize: fontSize.button, ...font.bold },
  secondary: { height: 52, borderWidth: 1.5, borderColor: colors.outline },
  secondaryText: { color: colors.text, fontSize: fontSize.label, ...font.semibold },
  danger: { height: 60, backgroundColor: colors.danger },
  dangerText: { color: colors.white, fontSize: fontSize.heading, ...font.extrabold },
  text: { height: 48 },
  textText: { color: colors.textDim, fontSize: fontSize.label, ...font.semibold },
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
