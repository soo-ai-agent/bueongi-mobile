import type { ReactElement } from "react";
import { Pressable, Text, type PressableStateCallbackType } from "react-native";
import { StartupMessages } from "../enums/startup";
import { styles } from "./RetryButton.styles";

export function RetryButton({ onRetry }: { onRetry: () => void }): ReactElement {
  return (
    <Pressable
      onPress={onRetry}
      accessibilityRole="button"
      accessibilityLabel={StartupMessages.RETRY}
      style={({ pressed }: PressableStateCallbackType) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.text}>{StartupMessages.RETRY}</Text>
    </Pressable>
  );
}
