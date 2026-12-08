import type { ViewStyle } from "react-native";

const NO_STYLE: ViewStyle = {};

export function getStyleWhen<T>(isOn: boolean, style: T): T | ViewStyle {
  if (isOn) {
    return style;
  }
  return NO_STYLE;
}
