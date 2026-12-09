import type { ReactElement } from "react";
import { Pressable, Text, type AccessibilityState, type PressableStateCallbackType } from "react-native";
import { IconName } from "../enums/icon";
import type { ButtonLook } from "../types/button";
import { getStyleWhen } from "../lib/styleWhen";
import { Icon } from "./Icon";
import { BUTTON_ICON_SIZE, KIND_STYLES, styles, type ButtonKindStyle } from "./Button.styles";

interface Props extends ButtonLook {
  label: string;
  onPress: () => void;
}

const ENABLED_STATE: AccessibilityState = { disabled: false };
const DISABLED_STATE: AccessibilityState = { disabled: true };

function getAccessibilityState(disabled: boolean): AccessibilityState {
  if (disabled) {
    return DISABLED_STATE;
  }
  return ENABLED_STATE;
}

export function Button({ label, onPress, kind, icon, disabled }: Props): ReactElement {
  const hasIcon: boolean = icon !== IconName.NONE;
  const kindStyle: ButtonKindStyle = KIND_STYLES[kind];
  const accessibilityState: AccessibilityState = getAccessibilityState(disabled);

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={accessibilityState}
      style={({ pressed }: PressableStateCallbackType) => [
        styles.base,
        kindStyle.container,
        getStyleWhen(pressed, styles.pressed),
        getStyleWhen(disabled, styles.disabled),
      ]}
    >
      {hasIcon ? <Icon name={icon} size={BUTTON_ICON_SIZE} color={kindStyle.iconColor} /> : <></>}
      <Text style={kindStyle.text}>{label}</Text>
    </Pressable>
  );
}
