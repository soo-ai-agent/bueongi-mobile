import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from "./MissingDestination.styles";

export function MissingDestination({ action }: { action: ReactNode }) {
  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <Text style={styles.emoji}>📍</Text>
      <Text style={styles.title}>목적지가 없어요</Text>
      <Text style={styles.description}>먼저 목적지를 검색해 주세요.</Text>
      <View style={styles.action}>{action}</View>
    </SafeAreaView>
  );
}
