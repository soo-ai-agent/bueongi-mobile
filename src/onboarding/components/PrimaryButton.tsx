import { Pressable, Text } from "react-native";
import { styles } from "./PrimaryButton.styles";

export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.cta,
        pressed && styles.ctaPressed,
        disabled && styles.ctaDisabled,
      ]}
    >
      <Text style={styles.ctaText}>{label}</Text>
    </Pressable>
  );
}
