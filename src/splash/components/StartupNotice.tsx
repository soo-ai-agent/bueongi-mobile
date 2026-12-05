import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { styles } from "./StartupNotice.styles";

export function StartupNotice({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      {children}
    </View>
  );
}
