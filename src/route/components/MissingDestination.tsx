import type { ReactElement, ReactNode } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import { RouteComparisonLabel } from "../enums/routeComparison";
import { MISSING_ICON_SIZE, styles } from "./MissingDestination.styles";

const MISSING_ICON: ReactElement = (
  <View style={styles.iconCircle}>
    <Icon name={IconName.PIN} size={MISSING_ICON_SIZE} color={colors.primary} />
  </View>
);

export function MissingDestination({ action }: { action: ReactNode }): ReactElement {
  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      {MISSING_ICON}
      <Text style={styles.title}>{RouteComparisonLabel.MISSING_TITLE}</Text>
      <Text style={styles.description}>{RouteComparisonLabel.MISSING_DESCRIPTION}</Text>
      <View style={styles.action}>{action}</View>
    </SafeAreaView>
  );
}
