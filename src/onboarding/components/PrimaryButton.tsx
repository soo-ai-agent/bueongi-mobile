import type { ReactElement } from "react";
import { Pressable, Text, type PressableStateCallbackType } from "react-native";
import { styles } from "./PrimaryButton.styles";

export function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }): ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }: PressableStateCallbackType) => [styles.cta, pressed && styles.ctaPressed]}
    >
      <Text style={styles.ctaText}>{label}</Text>
    </Pressable>
  );
}
