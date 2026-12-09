import {
  StyleSheet, type TextStyle, type ViewStyle, type PressableStateCallbackType, type StyleProp
} from "react-native";
import type { MapMarkerType } from "../../common/enums/map";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors, font, fontSize, PRESSED_OPACITY, radius, getSpacing } from "../../common/lib/theme";
import { SPOT_LOOKS } from "./SafetySpotBadge.styles";

const chip: ViewStyle = {
  height: 32,
  flexDirection: "row",
  alignItems: "center",
  gap: 6,
  paddingLeft: getSpacing(1),
  paddingRight: 10,
  borderRadius: radius.full,
  backgroundColor: colors.backgroundRaised,
};
const text: TextStyle = { fontSize: fontSize.small, ...font.semibold, color: colors.text };

export const styles = StyleSheet.create({
  root: { gap: 10 },
  chips: { gap: 6, paddingHorizontal: getSpacing(4) },
  chip,
  pressed: { opacity: PRESSED_OPACITY },
  chipUnknown: {
    ...chip,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.outline,
  },
  icon: { width: 24, height: 24 },
  iconUnknown: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    backgroundColor: colors.panel,
    alignItems: "center",
    justifyContent: "center",
  },
  text,
  textUnknown: { ...text, color: colors.textWeak },
  notice: {
    alignSelf: "flex-start",
    marginLeft: getSpacing(4),
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(2),
    paddingVertical: getSpacing(2),
    paddingHorizontal: getSpacing(3),
    backgroundColor: colors.backgroundRaised,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.small,
    shadowColor: colors.shadow,
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  noticeText: { color: colors.textLight, ...font.regular, fontSize: fontSize.small },
});

export function getChipStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.chip, getStyleWhen(pressed, styles.pressed)];
}

export function getIconStyle(type: MapMarkerType): StyleProp<ViewStyle> {
  return [SPOT_LOOKS[type].circle, styles.icon];
}
