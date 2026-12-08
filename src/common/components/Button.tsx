import type { ReactElement } from "react";
import { Pressable, Text, type AccessibilityState, type PressableStateCallbackType } from "react-native";
import { ButtonVariant } from "../enums/button";
import type { IconName } from "../enums/icon";
import { styleWhen } from "../lib/styleWhen";
import { Icon } from "./Icon";
import { BUTTON_ICON_SIZE, VARIANT_STYLES, styles, type ButtonVariantStyle } from "./Button.styles";

interface Props {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
}

const ENABLED_STATE: AccessibilityState = { disabled: false };
const DISABLED_STATE: AccessibilityState = { disabled: true };

function accessibilityStateOf(disabled: boolean): AccessibilityState {
  if (disabled) {
    return DISABLED_STATE;
  }
  return ENABLED_STATE;
}

export function Button({
  label,
  onPress,
  variant = ButtonVariant.ACCENT,
  icon,
  disabled = false,
}: Props): ReactElement {
  const variantStyle: ButtonVariantStyle = VARIANT_STYLES[variant];
  const accessibilityState: AccessibilityState = accessibilityStateOf(disabled);

  const iconView = (): ReactElement | null => {
    if (!icon) {
      return null;
    }
    return <Icon name={icon} size={BUTTON_ICON_SIZE} color={variantStyle.iconColor} />;
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={accessibilityState}
      style={({ pressed }: PressableStateCallbackType) => [
        styles.base, variantStyle.container, styleWhen(pressed, styles.pressed), styleWhen(disabled, styles.disabled),
      ]}
    >
      {iconView()}
      <Text style={variantStyle.text}>{label}</Text>
    </Pressable>
  );
}
