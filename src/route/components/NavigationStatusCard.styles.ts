import { StyleSheet, type PressableStateCallbackType, type StyleProp, type ViewStyle } from "react-native";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors, font, fontSize, PRESSED_OPACITY, radius, getSpacing, TOUCH_TARGET } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.backgroundRaised,
    borderRadius: radius.large,
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
    paddingVertical: 14,
    paddingHorizontal: getSpacing(4),
    gap: 10,
  },
  row: { flexDirection: "row", alignItems: "center", gap: getSpacing(3) },
  owl: { width: 52, height: 52 },
  spinner: { width: TOUCH_TARGET, height: TOUCH_TARGET },
  weakIcon: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: radius.full,
    backgroundColor: colors.orangeGlass,
    alignItems: "center",
    justifyContent: "center",
  },
  texts: { flex: 1, minWidth: 0 },
  caption: { color: colors.primary, fontSize: fontSize.note, ...font.bold },
  headline: {
    color: colors.text,
    fontSize: fontSize.headline,
    lineHeight: 31,
    ...font.bold,
    fontVariant: ["tabular-nums"],
  },
  warningCaption: { color: colors.orangeLight, fontSize: fontSize.note, ...font.bold },
  warningHeadline: { color: colors.text, fontSize: fontSize.button, lineHeight: 24, ...font.semibold },
  emergencyButton: {
    width: 52,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.dangerBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  emergencyNumber: { color: colors.dangerText, fontSize: fontSize.label, lineHeight: 18, ...font.extrabold },
  emergencyReport: { color: colors.dangerText, fontSize: fontSize.tiny, lineHeight: 13, ...font.semibold },
  divider: { height: 1, backgroundColor: colors.border },
  info: { color: colors.textDim, ...font.regular, fontSize: fontSize.note, fontVariant: ["tabular-nums"] },
  pressed: { opacity: PRESSED_OPACITY },
});

export function getEmergencyButtonStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.emergencyButton, getStyleWhen(pressed, styles.pressed)];
}
