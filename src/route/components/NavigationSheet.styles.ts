import { StyleSheet } from "react-native";
import type { PressableStateCallbackType, StyleProp, TextStyle, ViewStyle } from "react-native";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors, font, fontSize, PRESSED_OPACITY, radius, getSpacing } from "../../common/lib/theme";
import type { PressStyle } from "../../common/types/button";

const sheet = {
  backgroundColor: colors.sheet,
  borderTopLeftRadius: radius.extraLarge,
  borderTopRightRadius: radius.extraLarge,
  paddingHorizontal: getSpacing(5),
  paddingTop: getSpacing(5),
  paddingBottom: getSpacing(6),
  gap: 10,
  shadowColor: colors.shadow,
  shadowOpacity: 0.45,
  shadowRadius: 32,
  shadowOffset: { width: 0, height: -12 },
  elevation: 16,
};
const button: ViewStyle = { height: 56, borderRadius: radius.medium, alignItems: "center", justifyContent: "center" };
const buttonText: TextStyle = { color: colors.text, fontSize: fontSize.button, ...font.semibold };
const noticeText: TextStyle = {
  flex: 1,
  ...font.regular,
  fontSize: fontSize.body,
  lineHeight: 22,
  color: colors.textLight,
};
const dot: ViewStyle = { width: 8, height: 8, borderRadius: radius.full };

export const styles = StyleSheet.create({
  sheet,
  nearSheet: { ...sheet, paddingTop: getSpacing(3), gap: getSpacing(4) },
  handle: { alignSelf: "center", width: 40, height: 4, borderRadius: radius.full, backgroundColor: colors.panelSoft },
  notice: { flexDirection: "row", alignItems: "center", gap: getSpacing(2), paddingBottom: 2 },
  noticeText,
  noticeTextDim: { ...noticeText, color: colors.textDim },
  sharedDot: { ...dot, backgroundColor: colors.successSoft },
  warningDot: { ...dot, backgroundColor: colors.orangeLight },
  softButton: { ...button, backgroundColor: colors.panel },
  softText: buttonText,
  outlineButton: { ...button, borderWidth: 1.5, borderColor: colors.outline },
  outlineText: buttonText,
  dangerButton: { ...button, borderWidth: 1.5, borderColor: colors.dangerBorder },
  dangerText: { ...buttonText, color: colors.dangerText, ...font.bold },
  nearTexts: { gap: 6 },
  nearDistance: { color: colors.textDim, fontSize: fontSize.note, ...font.semibold, fontVariant: ["tabular-nums"] },
  nearTitle: { color: colors.text, fontSize: fontSize.headline, lineHeight: 32, ...font.bold },
  nearBody: { color: colors.textDim, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  actions: { gap: 10 },
  pressed: { opacity: PRESSED_OPACITY },
});

export function getNoticeTextStyle(isShared: boolean): TextStyle {
  if (isShared) {
    return styles.noticeText;
  }
  return styles.noticeTextDim;
}

export function makeToneButtonStyle(container: ViewStyle): PressStyle {
  function getToneButtonStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
    return [container, getStyleWhen(pressed, styles.pressed)];
  }

  return getToneButtonStyle;
}

export function getSheetStyle(bottomInset: number): StyleProp<ViewStyle> {
  return [styles.sheet, { paddingBottom: styles.sheet.paddingBottom + bottomInset }];
}

export function getNearSheetStyle(bottomInset: number): StyleProp<ViewStyle> {
  return [styles.nearSheet, { paddingBottom: styles.nearSheet.paddingBottom + bottomInset }];
}
