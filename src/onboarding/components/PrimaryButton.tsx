import type { ReactElement } from "react";
import { Pressable, Text, type PressableStateCallbackType } from "react-native";
import { styles } from "./PrimaryButton.styles";

interface Props {
  label: string;
  onPress: () => void;
  isDisabled?: boolean;
}

export function PrimaryButton({ label, onPress, isDisabled = false }: Props): ReactElement {
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      style={({ pressed }: PressableStateCallbackType) => [
        styles.cta, pressed && styles.ctaPressed, isDisabled && styles.ctaDisabled
      ]}
    >
      <Text style={styles.ctaText}>{label}</Text>
    </Pressable>
  );
}
