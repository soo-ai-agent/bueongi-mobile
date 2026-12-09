import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import { HomeSetupLabel } from "../enums/homeSetup";
import { PIN_ICON_SIZE, styles } from "./HomeSetupPin.styles";

export function HomeSetupPin(): ReactElement {
  return (
    <View style={styles.pinOverlay} pointerEvents="none">
      <View style={styles.pinBox}>
        <Text style={styles.mapHint}>{HomeSetupLabel.MAP_HINT}</Text>
        <View style={styles.pinShadow} />
        <View style={styles.pinHead} accessibilityRole="image" accessibilityLabel={HomeSetupLabel.PIN}>
          <View style={styles.pinIcon}>
            <Icon name={IconName.HOME} size={PIN_ICON_SIZE} color={colors.onPrimaryText} />
          </View>
        </View>
      </View>
    </View>
  );
}
