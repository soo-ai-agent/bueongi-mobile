import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createStyles } from "./MissingDestination.styles";
import { useStyles } from "../../common/lib/theme";

interface Props {
  action: ReactNode;
}

export function MissingDestination({ action }: Props) {
  const styles = useStyles(createStyles);
  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <Text style={styles.emoji}>📍</Text>
      <Text style={styles.title}>목적지가 없어요</Text>
      <Text style={styles.description}>먼저 목적지를 검색해 주세요.</Text>
      <View style={styles.action}>{action}</View>
    </SafeAreaView>
  );
}
