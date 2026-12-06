import type { ReactElement, ReactNode } from "react";
import { Text, View } from "react-native";
import { styles } from "./StartupNotice.styles";

interface Props {
  title: string;
  body: string;
  children: ReactNode;
}

export function StartupNotice({ title, body, children }: Props): ReactElement {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      <View style={styles.actions}>{children}</View>
    </View>
  );
}
