import type { ReactElement } from "react";
import { Pressable, Text, type AccessibilityState, type PressableStateCallbackType } from "react-native";
import { ButtonVariant } from "../enums/button";
import type { IconName } from "../enums/icon";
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

export function Button({
  label,
  onPress,
  variant = ButtonVariant.ACCENT,
  icon,
  disabled = false,
}: Props): ReactElement {
  const variantStyle: ButtonVariantStyle = VARIANT_STYLES[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={disabled ? DISABLED_STATE : ENABLED_STATE}
      style={({ pressed }: PressableStateCallbackType) => [
        styles.base, variantStyle.container, pressed ? styles.pressed : null, disabled ? styles.disabled : null,
      ]}
    >
      {icon ? <Icon name={icon} size={BUTTON_ICON_SIZE} color={variantStyle.iconColor} /> : null}
      <Text style={variantStyle.text}>{label}</Text>
    </Pressable>
  );
}
