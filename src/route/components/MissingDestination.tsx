import type { ReactElement, ReactNode } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RouteComparisonLabel } from "../enums/routeComparison";
import { styles } from "./MissingDestination.styles";

export function MissingDestination({ action }: { action: ReactNode }): ReactElement {
  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <Text style={styles.emoji}>{RouteComparisonLabel.MISSING_ICON}</Text>
      <Text style={styles.title}>{RouteComparisonLabel.MISSING_TITLE}</Text>
      <Text style={styles.description}>{RouteComparisonLabel.MISSING_DESCRIPTION}</Text>
      <View style={styles.action}>{action}</View>
    </SafeAreaView>
  );
}
