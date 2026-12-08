import type { ReactElement } from "react";
import { Text, View, type TextStyle, type ViewStyle } from "react-native";
import { Icon } from "../../common/components/Icon";
import { colors } from "../../common/lib/theme";
import { SafetyFacilityLabel } from "../enums/safetyFacility";
import type { SafetySpotCount } from "../types/safetySpot";
import { SPOT_ICON_SIZE, SPOT_LOOKS, styles, type SpotLook } from "./SafetySpotBadge.styles";

function getCircleStyle(look: SpotLook, hasData: boolean): ViewStyle {
  if (hasData) {
    return look.circle;
  }
  return look.circleNoData;
}

function getCountStyle(hasSpots: boolean): TextStyle {
  if (hasSpots) {
    return styles.count;
  }
  return styles.countEmpty;
}

function getCountText(hasData: boolean, count: number): number | string {
  if (hasData) {
    return count;
  }
  return SafetyFacilityLabel.NO_DATA;
}

export function SafetySpotBadge({ type, hasData, count }: SafetySpotCount): ReactElement {
  const look: SpotLook = SPOT_LOOKS[type];
  const hasSpots: boolean = hasData && count > 0;
  const circleStyle: ViewStyle = getCircleStyle(look, hasData);
  const countStyle: TextStyle = getCountStyle(hasSpots);
  const countText: number | string = getCountText(hasData, count);

  return (
    <View style={styles.badge}>
      <View style={circleStyle}>
        <Icon name={look.icon} size={SPOT_ICON_SIZE} color={colors.primaryDeep} />
      </View>
      <Text style={countStyle}>
        {countText}
      </Text>
    </View>
  );
}
