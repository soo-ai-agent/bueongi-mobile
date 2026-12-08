import { StyleSheet, type ViewStyle } from "react-native";
import { ChipTone } from "../enums/chip";
import { colors, font, fontSize, PRESSED_OPACITY, radius, getSpacing } from "../lib/theme";

export const CHIP_ICON_SIZE: number = 14;

const iconCircle: ViewStyle = {
  width: 24,
  height: 24,
  borderRadius: radius.full,
  borderWidth: 2,
  backgroundColor: colors.markerFill,
  alignItems: "center",
  justifyContent: "center",
};

export const styles = StyleSheet.create({
  chip: {
    height: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingLeft: getSpacing(1),
    paddingRight: 10,
    borderRadius: radius.full,
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.bgElevated,
  },
  chipSelected: { borderColor: colors.primary },
  neutral: { ...iconCircle, borderColor: colors.outline },
  green: { ...iconCircle, borderColor: colors.success },
  amber: { ...iconCircle, borderColor: colors.amber },
  red: { ...iconCircle, borderColor: colors.rose },
  blue: { ...iconCircle, borderColor: colors.blue },
  purple: { ...iconCircle, borderColor: colors.purple },
  label: { color: colors.text, fontSize: fontSize.small, ...font.semibold },
  pressed: { opacity: PRESSED_OPACITY },
});

export const TONE_STYLES: Record<ChipTone, ViewStyle> = {
  [ChipTone.NEUTRAL]: styles.neutral,
  [ChipTone.GREEN]: styles.green,
  [ChipTone.AMBER]: styles.amber,
  [ChipTone.RED]: styles.red,
  [ChipTone.BLUE]: styles.blue,
  [ChipTone.PURPLE]: styles.purple,
};
