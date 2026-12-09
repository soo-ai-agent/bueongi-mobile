import type { ReactElement } from "react";
import { Pressable, Text, View, type AccessibilityState, type ViewStyle } from "react-native";
import { RouteCompareLabel, getRouteCardLabel } from "../enums/routeCompare";
import { getSpotCountLabel, getSpotNoDataLabel } from "../enums/safetySpot";
import type { RouteCard } from "../types/routeCompare";
import type { SafetySpotCount } from "../types/safetySpot";
import { SafetySpotBadge } from "./SafetySpotBadge";
import { styles } from "./RouteOptionCard.styles";

interface Props extends RouteCard {
  onPreview: () => void;
}

const NOT_PICKED_STATE: AccessibilityState = { selected: false };
const PICKED_STATE: AccessibilityState = { selected: true };

const RECOMMENDED_BADGE: ReactElement = (
  <View style={styles.recommended}>
    <Text style={styles.recommendedText}>{RouteCompareLabel.RECOMMENDED}</Text>
  </View>
);

function getSpotText(spot: SafetySpotCount): string {
  if (spot.hasData) {
    return getSpotCountLabel(spot.label, spot.count);
  }
  return getSpotNoDataLabel(spot.label);
}

function getPickedState(isActive: boolean): AccessibilityState {
  if (isActive) {
    return PICKED_STATE;
  }
  return NOT_PICKED_STATE;
}

function getCardStyle(isActive: boolean): ViewStyle {
  if (isActive) {
    return styles.cardActive;
  }
  return styles.card;
}

export function RouteOptionCard({
  option, name, time, isActive, isRecommended, safetySpots, onPreview
}: Props): ReactElement {
  const pickedState: AccessibilityState = getPickedState(isActive);
  const cardStyle: ViewStyle = getCardStyle(isActive);

  const spotBadges: ReactElement[] = [];
  const spotTexts: string[] = [];
  for (const spot of safetySpots) {
    spotBadges.push(<SafetySpotBadge key={spot.type} {...spot} />);
    const spotText: string = getSpotText(spot);
    spotTexts.push(spotText);
  }

  return (
    <Pressable
      onPress={onPreview}
      accessibilityRole="radio"
      accessibilityState={pickedState}
      accessibilityLabel={getRouteCardLabel(name, option.time, option.distance, spotTexts)}
      style={cardStyle}
    >
      <View style={styles.header}>
        <Text style={styles.name} numberOfLines={1}>{name}</Text>
        {isRecommended ? RECOMMENDED_BADGE : <></>}
        <Text style={styles.distance}>{option.distance}</Text>
        <Text style={styles.time}>
          {time.value}
          <Text style={styles.timeUnit}>{time.unit}</Text>
        </Text>
      </View>

      <View style={styles.spotRow}>{spotBadges}</View>
    </Pressable>
  );
}
