import type { ReactElement } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useColors, useStyles } from "../../common/lib/theme";
import type { NativeDestination } from "../../common/types/types";
import { PlaceResultRow } from "./PlaceResultRow";
import { createStyles } from "./PlaceResults.styles";

export function PlaceResults({
  keyword,
  results,
  isSearching,
  hasSearchFailed,
  isSearchUnavailable,
  onRetry,
  onSelect,
}: {
  keyword: string;
  results: NativeDestination[];
  isSearching: boolean;
  hasSearchFailed: boolean;
  isSearchUnavailable: boolean;
  onRetry: () => void;
  onSelect: (place: NativeDestination) => void;
}) {
  const colors = useColors();
  const styles = useStyles(createStyles);
  if ((isSearchUnavailable || hasSearchFailed) && results.length === 0) {
    let title: string;
    let description: string;
    if (isSearchUnavailable) {
      title = "지금은 장소 검색을 쓸 수 없어요";
      description = "서버가 장소 검색을 제공하지 못하는 상태예요. 잠시 후에도 계속되면 관리자에게 문의해 주세요.";
    } else {
      title = "검색 결과를 불러올 수 없어요";
      description = "잠시 후 다시 시도하거나, 다른 검색어로 검색해 보세요.";
    }
    return (
      <View style={styles.stateBox}>
        <Text style={styles.stateEmoji}>📍</Text>
        <Text style={styles.stateTitle}>{title}</Text>
        <Text style={styles.stateDesc}>{description}</Text>
        <Pressable
          onPress={onRetry}
          accessibilityRole="button"
          style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
        >
          <Text style={styles.retryButtonText}>↻ 다시 시도</Text>
        </Pressable>
      </View>
    );
  }
  if (isSearching && results.length === 0) {
    return (
      <View style={styles.stateBox}>
        <ActivityIndicator size="small" color={colors.blue} />
        <Text style={styles.stateDesc}>장소를 검색하는 중이에요…</Text>
      </View>
    );
  }
  if (results.length > 0) {
    const rows: ReactElement[] = [];
    for (const place of results) {
      rows.push(
        <PlaceResultRow
          key={`${place.name}|${place.lat},${place.lng}`}
          place={place}
          onPress={() => onSelect(place)}
        />
      );
    }
    return (
      <View style={styles.resultList}>
        {rows}
      </View>
    );
  }
  return (
    <View style={styles.stateBox}>
      <Text style={styles.stateEmoji}>📍</Text>
      <Text style={styles.stateTitle}>'{keyword}' 검색 결과가 없어요</Text>
      <Text style={styles.stateDesc}>다른 장소명이나 주소로 검색해 보세요.</Text>
    </View>
  );
}
