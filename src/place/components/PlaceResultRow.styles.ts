import { StyleSheet, type PressableStateCallbackType, type StyleProp, type ViewStyle } from "react-native";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors, font, fontSize, PRESSED_OPACITY, radius, getSpacing } from "../../common/lib/theme";

export const RESULT_ICON_SIZE: number = 20;

export const styles = StyleSheet.create({
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 64,
    paddingVertical: getSpacing(2),
    paddingHorizontal: getSpacing(1),
    borderRadius: 14,
  },
  resultRowPressed: { opacity: PRESSED_OPACITY },
  resultIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.panel,
    alignItems: "center",
    justifyContent: "center",
  },
  resultBody: { flex: 1, minWidth: 0 },
  resultName: { color: colors.text, fontSize: fontSize.label, ...font.semibold },
  resultNameMatch: { color: colors.primary },
  resultAddress: { color: colors.textDim, ...font.regular, fontSize: fontSize.small },
  resultDistance: { color: colors.textDim, ...font.regular, fontSize: fontSize.small, fontVariant: ["tabular-nums"] },
});

export function getRowStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.resultRow, getStyleWhen(pressed, styles.resultRowPressed)];
}
