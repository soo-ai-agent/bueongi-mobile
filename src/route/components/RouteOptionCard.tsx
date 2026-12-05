import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import type { RouteOption } from "../../common/types/types";
import { countSafetySpots } from "../services/safetySpotCounts";
import { styles } from "./RouteOptionCard.styles";

interface Props {
  option: RouteOption;
  isActive: boolean;
  onPreview: () => void;
  onOpenDetail: () => void;
}

export function RouteOptionCard({ option, isActive, onPreview, onOpenDetail }: Props): ReactElement {
  const tagChips: ReactElement[] = [];
  for (const tag of option.tags) {
    tagChips.push(
      <View key={tag.text} style={styles.tag}>
        <Text style={styles.tagText}>{tag.text}</Text>
      </View>,
    );
  }

  const safetySpotChips: ReactElement[] = [];
  for (const spot of countSafetySpots(option.markers)) {
    if (spot.count > 0) {
      safetySpotChips.push(
        <View key={spot.type} style={styles.safetySpotChip}>
          <Text style={styles.safetySpotChipText}>{spot.label} {spot.count}</Text>
        </View>,
      );
    }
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
          <Text style={styles.optionMeta}>
            {option.time} · {option.dist}
          </Text>
        </View>
        <Pressable
          onPress={onOpenDetail}
          accessibilityRole="button"
          accessibilityLabel={`${option.name} 경로 보기`}
          style={({ pressed }: PressableStateCallbackType) => [styles.detailButton, pressed && styles.pressed]}
        >
          <Text style={styles.detailButtonText}>경로 보기</Text>
        </Pressable>
      </View>

      {option.score > 0 ? (
        <Text style={styles.scoreLine}>
          <Text style={styles.scoreLabel}>안전 점수 </Text>
          <Text style={styles.scoreValue}>{option.score}점</Text>
        </Text>
      ) : (
        option.tags.length > 0 && <View style={styles.tagRow}>{tagChips}</View>
      )}

      {safetySpotChips.length > 0 && <View style={styles.safetySpotRow}>{safetySpotChips}</View>}
    </Pressable>
  );
}
