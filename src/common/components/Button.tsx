import type { ReactElement } from "react";
import { Text, TouchableOpacity, type AccessibilityState } from "react-native";
import { IconName } from "../enums/icon";
import { PRESSED_OPACITY } from "../lib/theme";
import type { ButtonLook } from "../types/button";
import { Icon } from "./Icon";
import { BUTTON_ICON_SIZE, KIND_STYLES, getButtonStyle, type ButtonKindStyle } from "./Button.styles";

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
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={accessibilityState}
      activeOpacity={PRESSED_OPACITY}
      style={getButtonStyle(kindStyle, disabled)}
    >
      {hasIcon ? <Icon name={icon} size={BUTTON_ICON_SIZE} color={kindStyle.iconColor} /> : <></>}
      <Text style={kindStyle.text}>{label}</Text>
    </TouchableOpacity>
  );
}
