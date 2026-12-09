import { StyleSheet, type PressableStateCallbackType, type StyleProp, type ViewStyle } from "react-native";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { PRESSED_OPACITY, radius, TOUCH_TARGET } from "../../common/lib/theme";

export const BACK_ICON_SIZE: number = 22;

export const styles = StyleSheet.create({
  button: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: radius.small,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: PRESSED_OPACITY },
});

export function getButtonStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.button, getStyleWhen(pressed, styles.pressed)];
}
