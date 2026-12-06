import type { ReactElement } from "react";
import { Pressable, Text, View, type AccessibilityState } from "react-native";
import { RouteComparisonLabel, routeCardLabelOf, spotCountOf } from "../enums/routeComparison";
import { RouteScoreLabel, scorePointsOf } from "../enums/routeScore";
import { routeMetaOf } from "../enums/routeText";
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
  option, isActive, isRecommended, hasScore, safetySpots, onPreview
}: Props): ReactElement {
  const tagChips: ReactElement[] = [];
  for (const [index, tag] of option.tags.entries()) {
    tagChips.push(
      <View key={`${index}-${tag.text}`} style={styles.tag}>
        <Text style={styles.tagText}>{tag.text}</Text>
      </View>,
    );
  }

  const spotBadges: ReactElement[] = [];
  const spotTexts: string[] = [];
  for (const spot of safetySpots) {
    spotBadges.push(<SafetySpotBadge key={spot.type} type={spot.type} count={spot.count} />);
    spotTexts.push(spotCountOf(spot.label, spot.count));
  }

  return (
    <Pressable
      onPress={onPreview}
      accessibilityRole="radio"
      accessibilityState={isActive ? SELECTED_STATE : UNSELECTED_STATE}
      accessibilityLabel={routeCardLabelOf(option.name, routeMetaOf(option.time, option.dist), spotTexts)}
      style={isActive ? styles.cardActive : styles.card}
    >
      <View style={styles.header}>
        <Text style={styles.name} numberOfLines={1}>{option.name}</Text>
        {isRecommended ? RECOMMENDED_BADGE : null}
        <Text style={styles.dist}>{option.dist}</Text>
        <Text style={styles.time}>{option.time}</Text>
      </View>

      <View style={styles.spotRow}>{spotBadges}</View>

      {hasScore ? (
        <Text style={styles.scoreLabel}>
          {RouteScoreLabel.TITLE} <Text style={styles.scoreValue}>{scorePointsOf(option.score)}</Text>
        </Text>
      ) : null}
      {!hasScore && tagChips.length > 0 ? <View style={styles.tagRow}>{tagChips}</View> : null}
    </Pressable>
  );
}
