import type { ReactElement } from "react";
import { Pressable, Text, View, type AccessibilityState, type ViewStyle } from "react-native";
import { RouteComparisonLabel, getRouteCardLabel } from "../enums/routeComparison";
import { getSpotCountLabel, getSpotNoDataLabel } from "../enums/safetyFacility";
import type { RouteCard } from "../types/routeComparison";
import type { SafetySpotCount } from "../types/safetySpot";
import { SafetySpotBadge } from "./SafetySpotBadge";
import { styles } from "./RouteOptionCard.styles";

interface Props extends RouteCard {
  onPreview: () => void;
}

const UNSELECTED_STATE: AccessibilityState = { selected: false };
const SELECTED_STATE: AccessibilityState = { selected: true };

const RECOMMENDED_BADGE: ReactElement = (
  <View style={styles.recommended}>
    <Text style={styles.recommendedText}>{RouteComparisonLabel.RECOMMENDED}</Text>
  </View>
);

function getSpotText(spot: SafetySpotCount): string {
  if (spot.hasData) {
    return getSpotCountLabel(spot.label, spot.count);
  }
  return getSpotNoDataLabel(spot.label);
}

function getSelectedState(isActive: boolean): AccessibilityState {
  if (isActive) {
    return SELECTED_STATE;
  }
  return UNSELECTED_STATE;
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
  const selectedState: AccessibilityState = getSelectedState(isActive);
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
      accessibilityState={selectedState}
      accessibilityLabel={getRouteCardLabel(name, option.time, option.dist, spotTexts)}
      style={cardStyle}
    >
      <View style={styles.header}>
        <Text style={styles.name} numberOfLines={1}>{name}</Text>
        {isRecommended ? RECOMMENDED_BADGE : <></>}
        <Text style={styles.dist}>{option.dist}</Text>
        <Text style={styles.time}>
          {time.value}
          <Text style={styles.timeUnit}>{time.unit}</Text>
        </Text>
      </View>

      <View style={styles.spotRow}>{spotBadges}</View>
    </Pressable>
  );
}
