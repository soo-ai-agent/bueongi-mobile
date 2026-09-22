import { colors } from "../../common/lib/theme";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { styles } from "./PlaceSearchScreen.styles";
import { decodeRouteParam, encodeRouteParam } from "../../common/lib/routeParams";
import type { LatLng } from "../../common/types/types";
import { usePlaceSearchScreen } from "../hooks/usePlaceSearchScreen";
import { PlaceResultRow, PlaceResults } from "../components/PlaceResults";

export function PlaceSearchScreen() {
  const params = useLocalSearchParams<{
    saveAs?: string; asOrigin?: string; currentOrigin?: string; keyword?: string;
  }>();
  const currentOrigin = decodeRouteParam<LatLng>(params.currentOrigin);
  const {
    keyword, trimmed, changeKeyword, placeholder, saveLabel, results, recents, searching, problem,
    retry, selectPlace
  } = usePlaceSearchScreen(
    {
      saveAs: decodeRouteParam<{ slotId: string; label: string }>(params.saveAs),
      asOrigin: params.asOrigin === "true",
      initialKeyword: typeof params.keyword === "string" ? params.keyword : ""
    },
    {
      // 출발지 선택으로 들어왔으면 경로 비교 화면이 스택에 살아 있다 — 새로 쌓지 않고 되돌아간다.
      goToRouteComparisonWithOrigin: (origin) =>
        router.dismissTo({
          pathname: "/route-comparison", params: { manualOrigin: encodeRouteParam(origin) }
        }),
      goToConfirmLocation: (destination) =>
        router.push({
          pathname: "/confirm-location",
          params: {
            destination: encodeRouteParam(destination),
            ...(currentOrigin ? { manualOrigin: encodeRouteParam(currentOrigin) } : {}),
          },
        }),
      goBack: () => router.back(),
    },
  );

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="뒤로 가기"
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>‹</Text>
        </Pressable>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            autoFocus
            placeholder={placeholder}
            placeholderTextColor={colors.textDim}
            value={keyword}
            onChangeText={changeKeyword}
            returnKeyType="search"
            style={styles.searchInput}
          />
          {keyword.length > 0 && (
            <Pressable
              onPress={() => changeKeyword("")}
              accessibilityRole="button"
              accessibilityLabel="검색어 지우기"
            >
              <Text style={styles.clearIcon}>✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {saveLabel && (
          <View style={styles.saveNotice}>
            <Text style={styles.saveNoticeText}>
              <Text style={styles.saveNoticeStrong}>{saveLabel}</Text> 주소로 등록할 장소를 검색해
              선택하세요.
            </Text>
          </View>
        )}

        {!trimmed ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🕘 최근 검색</Text>
            {recents.length === 0 ? (
              <Text style={styles.emptyText}>최근 검색한 목적지가 없어요.</Text>
            ) : (
              recents.map((place) => (
                <PlaceResultRow
                  key={`${place.name}|${place.lat},${place.lng}`}
                  place={place}
                  onPress={() => selectPlace(place)}
                />
              ))
            )}
          </View>
        ) : (
          <PlaceResults
            keyword={trimmed}
            results={results}
            searching={searching}
            problem={problem}
            onRetry={retry}
            onSelect={selectPlace}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
