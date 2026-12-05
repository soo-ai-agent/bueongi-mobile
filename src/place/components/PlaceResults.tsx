import type { ReactElement } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { colors } from "../../common/lib/theme";
import type { NativeDestination } from "../../common/types/types";
import { PlaceSearchStatus } from "../enums/placeSearch";
import { placeKeyOf } from "../lib/placeKey";
import { PlaceResultRow } from "./PlaceResultRow";
import { styles } from "./PlaceResults.styles";

function PlaceSearchFailure({ title, description, onRetry }: {
  title: string;
  description: string;
  onRetry: () => void;
}): ReactElement {
  return (
    <View style={styles.stateBox}>
      <Text style={styles.stateEmoji}>📍</Text>
      <Text style={styles.stateTitle}>{title}</Text>
      <Text style={styles.stateDesc}>{description}</Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        style={({ pressed }: PressableStateCallbackType) => [styles.retryButton, pressed && styles.pressed]}
      >
        <Text style={styles.retryButtonText}>↻ 다시 시도</Text>
      </Pressable>
    </View>
  );
}

export function PlaceResults({ keyword, results, searchStatus, onRetry, onSelect }: {
  keyword: string;
  results: NativeDestination[];
  searchStatus: Exclude<PlaceSearchStatus, PlaceSearchStatus.KEYWORD_TOO_SHORT>;
  onRetry: () => void;
  onSelect: (place: NativeDestination) => void;
}): ReactElement {
  switch (searchStatus) {
    case PlaceSearchStatus.UNAVAILABLE:
      return (
        <PlaceSearchFailure
          title="지금은 장소 검색을 쓸 수 없어요"
          description="서버가 장소 검색을 제공하지 못하는 상태예요. 잠시 후에도 계속되면 관리자에게 문의해 주세요."
          onRetry={onRetry}
        />
      );
    case PlaceSearchStatus.FAILED:
      return (
        <PlaceSearchFailure
          title="검색 결과를 불러올 수 없어요"
          description="잠시 후 다시 시도하거나, 다른 검색어로 검색해 보세요."
          onRetry={onRetry}
        />
      );
    case PlaceSearchStatus.SEARCHING:
      return (
        <View style={styles.stateBox}>
          <ActivityIndicator size="small" color={colors.blue} />
          <Text style={styles.stateDesc}>장소를 검색하는 중이에요…</Text>
        </View>
      );
    case PlaceSearchStatus.FOUND: {
      const rows: ReactElement[] = [];
      for (const place of results) {
        rows.push(
          <PlaceResultRow key={placeKeyOf(place)} place={place} onPress={() => onSelect(place)} />
        );
      }
      return (
        <View style={styles.resultList}>
          {rows}
        </View>
      );
    }
    case PlaceSearchStatus.NOT_FOUND:
      return (
        <View style={styles.stateBox}>
          <Text style={styles.stateEmoji}>📍</Text>
          <Text style={styles.stateTitle}>'{keyword}' 검색 결과가 없어요</Text>
          <Text style={styles.stateDesc}>다른 장소명이나 주소로 검색해 보세요.</Text>
        </View>
      );
    default: {
      const unhandled: never = searchStatus;
      return unhandled;
    }
  }
}
