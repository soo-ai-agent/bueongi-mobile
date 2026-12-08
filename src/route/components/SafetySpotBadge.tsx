import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { Icon } from "../../common/components/Icon";
import { colors } from "../../common/lib/theme";
import { SafetyFacilityLabel } from "../enums/safetyFacility";
import type { SafetySpotCount } from "../types/safetySpot";
import { SPOT_ICON_SIZE, SPOT_LOOKS, styles, type SpotLook } from "./SafetySpotBadge.styles";

export function SafetySpotBadge({ type, hasData, count }: SafetySpotCount): ReactElement {
  const look: SpotLook = SPOT_LOOKS[type];
  const hasSpots: boolean = hasData && count > 0;

  return (
    <View style={styles.badge}>
      <View style={hasData ? look.circle : look.circleNoData}>
        <Icon name={look.icon} size={SPOT_ICON_SIZE} color={colors.primaryDeep} />
      </View>
      <Text style={hasSpots ? styles.count : styles.countEmpty}>
        {hasData ? count : SafetyFacilityLabel.NO_DATA}
      </Text>
    </View>
  );
}
