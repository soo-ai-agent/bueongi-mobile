import { StyleSheet, type PressableStateCallbackType, type StyleProp, type ViewStyle } from "react-native";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors, font, fontSize, PRESSED_OPACITY, radius, getSpacing, TOUCH_TARGET } from "../../common/lib/theme";

export const LOCATION_OFF_ICON_SIZE: number = 20;

export const styles = StyleSheet.create({
  card: {
    gap: getSpacing(3),
    marginHorizontal: getSpacing(4),
    paddingVertical: 14,
    paddingHorizontal: getSpacing(4),
    backgroundColor: colors.backgroundRaised,
    borderRadius: radius.medium,
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  head: { flexDirection: "row", alignItems: "flex-start", gap: getSpacing(3) },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.panel,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { flex: 1, minWidth: 0, gap: 2 },
  title: { color: colors.text, fontSize: fontSize.label, lineHeight: 22, ...font.bold },
  description: { color: colors.textDim, ...font.regular, fontSize: fontSize.note, lineHeight: 21 },
  settingsButton: {
    height: TOUCH_TARGET,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.small,
  },
  settingsText: { color: colors.primary, fontSize: fontSize.body, ...font.bold },
  pressed: { opacity: PRESSED_OPACITY },
});

export function getSettingsButtonStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.settingsButton, getStyleWhen(pressed, styles.pressed)];
}
