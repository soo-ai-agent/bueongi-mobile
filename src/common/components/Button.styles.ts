import { StyleSheet, type TextStyle, type ViewStyle, type StyleProp } from "react-native";
import { ButtonKind } from "../enums/button";
import { getStyleWhen } from "../lib/styleWhen";
import { colors, font, fontSize, PRESSED_OPACITY, radius, getSpacing } from "../lib/theme";

export const BUTTON_ICON_SIZE: number = 20;

export const styles = StyleSheet.create({
  base: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: getSpacing(2),
    borderRadius: radius.medium,
    paddingHorizontal: getSpacing(4),
  },
  accent: { height: 56, backgroundColor: colors.primary },
  accentText: { color: colors.onPrimaryText, fontSize: fontSize.button, ...font.bold },
  secondary: { height: 52, borderWidth: 1.5, borderColor: colors.outline },
  secondaryText: { color: colors.text, fontSize: fontSize.label, ...font.semibold },
  danger: { height: 60, backgroundColor: colors.danger },
  dangerText: { color: colors.white, fontSize: fontSize.heading, ...font.extrabold },
  text: { height: 48 },
  textText: { color: colors.textDim, fontSize: fontSize.label, ...font.semibold },
  pressed: { opacity: PRESSED_OPACITY },
  disabled: { opacity: 0.5 },
});

export interface ButtonKindStyle {
  container: ViewStyle;
  text: TextStyle;
  iconColor: string;
}

export const KIND_STYLES: Record<ButtonKind, ButtonKindStyle> = {
  [ButtonKind.ACCENT]: { container: styles.accent, text: styles.accentText, iconColor: colors.onPrimaryText },
  [ButtonKind.SECONDARY]: { container: styles.secondary, text: styles.secondaryText, iconColor: colors.text },
  [ButtonKind.DANGER]: { container: styles.danger, text: styles.dangerText, iconColor: colors.white },
  [ButtonKind.TEXT]: { container: styles.text, text: styles.textText, iconColor: colors.textDim },
};

export function getButtonStyle(kindStyle: ButtonKindStyle, disabled: boolean, pressed: boolean): StyleProp<ViewStyle> {
  return [
    styles.base,
    kindStyle.container,
    getStyleWhen(pressed, styles.pressed),
    getStyleWhen(disabled, styles.disabled),
  ];
}
