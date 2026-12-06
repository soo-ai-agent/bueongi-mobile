import type { ReactElement } from "react";
import { Pressable, Text, View, type AccessibilityState } from "react-native";
import { RouteComparisonLabel, routeCardLabelOf } from "../enums/routeComparison";
import { spotCountLabelOf, spotNoDataLabelOf } from "../enums/safetyFacility";
import type { RouteCard } from "../types/routeComparison";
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

export function RouteOptionCard({
  option, name, time, isActive, isRecommended, safetySpots, onPreview
}: Props): ReactElement {
  const spotBadges: ReactElement[] = [];
  const spotTexts: string[] = [];
  for (const spot of safetySpots) {
    spotBadges.push(<SafetySpotBadge key={spot.type} {...spot} />);
    spotTexts.push(spot.hasData ? spotCountLabelOf(spot.label, spot.count) : spotNoDataLabelOf(spot.label));
  }

  return (
    <Pressable
      onPress={onPreview}
      accessibilityRole="radio"
      accessibilityState={isActive ? SELECTED_STATE : UNSELECTED_STATE}
      accessibilityLabel={routeCardLabelOf(name, option.time, option.dist, spotTexts)}
      style={isActive ? styles.cardActive : styles.card}
    >
      <View style={styles.header}>
        <Text style={styles.name} numberOfLines={1}>{name}</Text>
        {isRecommended ? RECOMMENDED_BADGE : null}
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
