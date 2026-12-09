import type { PressableStateCallbackType, StyleProp, ViewStyle } from "react-native";
import type { ButtonKind } from "../enums/button";
import type { IconName } from "../enums/icon";

export interface ButtonLook {
  kind: ButtonKind;
  icon: IconName;
  disabled: boolean;
}

export type PressStyle = (state: PressableStateCallbackType) => StyleProp<ViewStyle>;
