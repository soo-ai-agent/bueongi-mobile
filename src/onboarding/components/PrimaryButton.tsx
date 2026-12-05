import { Pressable, Text } from "react-native";
import { styles } from "./PrimaryButton.styles";

export function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
    >
      <Text style={styles.ctaText}>{label}</Text>
    </Pressable>
  );
}
