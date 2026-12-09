import { StyleSheet, type PressableStateCallbackType, type StyleProp, type ViewStyle } from "react-native";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors, font, fontSize, PRESSED_OPACITY, radius, getSpacing, TOUCH_TARGET } from "../../common/lib/theme";

export const BACK_ICON_SIZE: number = 24;
export const CLEAR_ICON_SIZE: number = 22;

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  searchBar: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(1),
    marginTop: getSpacing(4),
    marginHorizontal: getSpacing(4),
    paddingRight: 6,
    backgroundColor: colors.backgroundRaised,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.medium,
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  barButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.small,
  },
  pressed: { opacity: PRESSED_OPACITY },
  searchInput: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    color: colors.text,
    fontSize: fontSize.button,
    ...font.medium,
    padding: 0,
  },
  scrollContent: {
    paddingHorizontal: getSpacing(4),
    paddingTop: getSpacing(5),
    paddingBottom: getSpacing(6),
    gap: getSpacing(5),
  },
});

export function getBarButtonStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.barButton, getStyleWhen(pressed, styles.pressed)];
}
