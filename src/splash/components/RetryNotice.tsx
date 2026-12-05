import { Pressable, Text, View } from "react-native";
import { StartupMessages } from "../enums/startup";
import { createStyles } from "./RetryNotice.styles";
import { useStyles } from "../../common/lib/theme";

interface Props {
  title: string;
  body: string;
  onRetry: () => void;
}

export function RetryNotice({ title, body, onRetry }: Props) {
  const styles = useStyles(createStyles);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel={StartupMessages.RETRY}
        style={({ pressed }) => [styles.retryButton, pressed && styles.retryPressed]}
      >
        <Text style={styles.retryText}>{StartupMessages.RETRY}</Text>
      </Pressable>
    </View>
  );
}
