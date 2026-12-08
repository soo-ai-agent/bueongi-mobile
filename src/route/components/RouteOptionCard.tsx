import type { ReactElement } from "react";
import { Pressable, Text, View, type AccessibilityState, type ViewStyle } from "react-native";
import { RouteComparisonLabel, routeCardLabelOf } from "../enums/routeComparison";
import { spotCountLabelOf, spotNoDataLabelOf } from "../enums/safetyFacility";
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

function spotTextOf(spot: SafetySpotCount): string {
  if (spot.hasData) {
    return spotCountLabelOf(spot.label, spot.count);
  }
  return spotNoDataLabelOf(spot.label);
}

function selectedStateOf(isActive: boolean): AccessibilityState {
  if (isActive) {
    return SELECTED_STATE;
  }
  return UNSELECTED_STATE;
}

function cardStyleOf(isActive: boolean): ViewStyle {
  if (isActive) {
    return styles.cardActive;
  }
  return styles.card;
}

export function RouteOptionCard({
  option, name, time, isActive, isRecommended, safetySpots, onPreview
}: Props): ReactElement {
  const selectedState: AccessibilityState = selectedStateOf(isActive);
  const cardStyle: ViewStyle = cardStyleOf(isActive);
  const spotBadges: ReactElement[] = [];
  const spotTexts: string[] = [];
  for (const spot of safetySpots) {
    spotBadges.push(<SafetySpotBadge key={spot.type} {...spot} />);
    const spotText: string = spotTextOf(spot);
    spotTexts.push(spotText);
  }
  const recommendedBadge = (): ReactElement | null => {
    if (!isRecommended) {
      return null;
    }
    return RECOMMENDED_BADGE;
  };

  return (
    <Pressable
      onPress={onPreview}
      accessibilityRole="radio"
      accessibilityState={selectedState}
      accessibilityLabel={routeCardLabelOf(name, option.time, option.dist, spotTexts)}
      style={cardStyle}
    >
      <View style={styles.header}>
        <Text style={styles.name} numberOfLines={1}>{name}</Text>
        {recommendedBadge()}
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
