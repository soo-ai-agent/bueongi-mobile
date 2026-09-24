import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { colors } from "../../common/lib/theme";
import type { NativeDestination } from "../../common/types/types";
import { styles } from "./PlaceResults.styles";

export function PlaceResultRow({
  place,
  onPress,
}: {
  place: NativeDestination;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.resultRow, pressed && styles.resultRowPressed]}
    >
      <View style={styles.resultIcon}>
        <Text style={styles.resultIconText}>📍</Text>
      </View>
      <View style={styles.resultBody}>
        <Text style={styles.resultName}>{place.name}</Text>
        {place.address.length > 0 && <Text style={styles.resultAddress}>{place.address}</Text>}
      </View>
    </Pressable>
  );
}

export function PlaceResults({
  keyword,
  results,
  searching,
  problem,
  unavailable,
  onRetry,
  onSelect,
}: {
  keyword: string;
  results: NativeDestination[];
  searching: boolean;
  problem: boolean;
  unavailable: boolean;
  onRetry: () => void;
  onSelect: (place: NativeDestination) => void;
}) {
  if (unavailable && results.length === 0) {
    return (
      <View style={styles.stateBox}>
        <Text style={styles.stateEmoji}>📍</Text>
        <Text style={styles.stateTitle}>지금은 장소 검색을 쓸 수 없어요</Text>
        <Text style={styles.stateDesc}>서버가 장소 검색을 제공하지 못하는 상태예요. 잠시 후에도 계속되면 관리자에게 문의해 주세요.</Text>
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
  if (problem && results.length === 0) {
    return (
      <View style={styles.stateBox}>
        <Text style={styles.stateEmoji}>📍</Text>
        <Text style={styles.stateTitle}>검색 결과를 불러올 수 없어요</Text>
        <Text style={styles.stateDesc}>잠시 후 다시 시도하거나, 다른 검색어로 검색해 보세요.</Text>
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
  if (searching && results.length === 0) {
    return (
      <View style={styles.stateBox}>
        <ActivityIndicator size="small" color={colors.blue} />
        <Text style={styles.stateDesc}>장소를 검색하는 중이에요…</Text>
      </View>
    );
  }
  if (results.length > 0) {
    return (
      <View style={styles.resultList}>
        {results.map((place) => (
          <PlaceResultRow
            key={`${place.name}|${place.lat},${place.lng}`}
            place={place}
            onPress={() => onSelect(place)}
          />
        ))}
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
