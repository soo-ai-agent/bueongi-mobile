import { Pressable, Text } from "react-native";
import { StartupMessages } from "../enums/startup";
import { styles } from "./RetryButton.styles";

export function RetryButton({ onRetry }: { onRetry: () => void }) {
  return (
    <Pressable
      onPress={onRetry}
      accessibilityRole="button"
      accessibilityLabel={StartupMessages.RETRY}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.text}>{StartupMessages.RETRY}</Text>
    </Pressable>
  );
}
