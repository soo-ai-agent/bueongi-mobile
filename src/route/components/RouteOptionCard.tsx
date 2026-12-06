import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { openDetailLabelOf, RouteComparisonLabel, spotCountOf } from "../enums/routeComparison";
import { RouteScoreLabel, scorePointsOf } from "../enums/routeScore";
import { routeMetaOf } from "../enums/routeText";
import type { RouteCard } from "../types/routeComparison";
import { styles } from "./RouteOptionCard.styles";

interface Props extends RouteCard {
  onPreview: () => void;
  onOpenDetail: () => void;
}

export function RouteOptionCard({
  option, isActive, hasScore, safetySpots, onPreview, onOpenDetail
}: Props): ReactElement {
  const tagChips: ReactElement[] = [];
  for (const [index, tag] of option.tags.entries()) {
    tagChips.push(
      <View key={`${index}-${tag.text}`} style={styles.tag}>
        <Text style={styles.tagText}>{tag.text}</Text>
      </View>,
    );
  }

  const safetySpotChips: ReactElement[] = [];
  for (const spot of safetySpots) {
    safetySpotChips.push(
      <View key={spot.type} style={styles.safetySpotChip}>
        <Text style={styles.safetySpotChipText}>{spotCountOf(spot.label, spot.count)}</Text>
      </View>,
    );
  }

  return (
    <Pressable
      onPress={onPreview}
      accessibilityRole="button"
      style={[styles.optionCard, isActive && styles.optionCardActive]}
    >
      <View style={styles.optionHeader}>
        <View style={styles.optionTitleWrap}>
          <Text style={[styles.optionName, isActive && styles.optionNameActive]}>{option.name}</Text>
          <Text style={styles.optionMeta}>{routeMetaOf(option.time, option.dist)}</Text>
        </View>
        <Pressable
          onPress={onOpenDetail}
          accessibilityRole="button"
          accessibilityLabel={openDetailLabelOf(option.name)}
          style={({ pressed }: PressableStateCallbackType) => [styles.detailButton, pressed && styles.pressed]}
        >
          <Text style={styles.detailButtonText}>{RouteComparisonLabel.OPEN_DETAIL}</Text>
        </Pressable>
      </View>

      {hasScore ? (
        <Text style={styles.scoreLine}>
          <Text style={styles.scoreLabel}>{RouteScoreLabel.TITLE} </Text>
          <Text style={styles.scoreValue}>{scorePointsOf(option.score)}</Text>
        </Text>
      ) : (
        option.tags.length > 0 && <View style={styles.tagRow}>{tagChips}</View>
      )}

      {safetySpotChips.length > 0 && <View style={styles.safetySpotRow}>{safetySpotChips}</View>}
    </Pressable>
  );
}
