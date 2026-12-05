import type { ReactElement } from "react";
import { useColors, useStyles } from "../../common/lib/theme";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { createStyles } from "./PlaceSearchScreen.styles";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { LatLng, NativeDestination } from "../../common/types/types";
import { usePlaceSearch } from "../hooks/usePlaceSearch";
import { useSearchKeyword } from "../hooks/useSearchKeyword";
import { useRecentDestinations } from "../hooks/useRecentDestinations";
import { useSelectPlace } from "../hooks/useSelectPlace";
import { PlaceResultRow } from "../components/PlaceResultRow";
import { PlaceResults } from "../components/PlaceResults";

type Props = NativeStackScreenProps<RootStackParamList, "PlaceSearch">;

export function PlaceSearchScreen({ navigation, route }: Props) {
  const colors = useColors();
  const styles = useStyles(createStyles);
  const currentOrigin: LatLng | undefined = route.params?.currentOrigin;
  const saveAs: { savedPlaceId: string; label: string } | undefined = route.params?.saveAs;
  const isOriginSearch: boolean = Boolean(route.params?.isOriginSearch);

  // 화면이 단일책임 훅들을 직접 조립한다.
  const { keyword, changeKeyword } = useSearchKeyword(route.params?.keyword ?? "");
  const { results, isSearching, hasSearchFailed, isSearchUnavailable, retry } = usePlaceSearch(keyword);
  const recents: NativeDestination[] = useRecentDestinations();
  const selectPlace = useSelectPlace(
    { saveAs, isOriginSearch },
    {
      goToRouteComparisonWithOrigin: (origin) =>
        navigation.navigate({
          name: "RouteComparison",
          params: { manualOrigin: origin },
          merge: true,
        }),
      goToConfirmLocation: (destination) => {
        if (currentOrigin) {
          navigation.navigate("ConfirmLocation", { destination, manualOrigin: currentOrigin });
        } else {
          navigation.navigate("ConfirmLocation", { destination });
        }
      },
      goBack: () => navigation.goBack(),
    },
  );

  const trimmed: string = keyword.trim();
  let saveLabel: string = "";
  if (saveAs) {
    saveLabel = saveAs.label;
  }
  let placeholder: string = "장소, 버스, 지하철역 검색";
  if (isOriginSearch) {
    placeholder = "출발지로 지정할 장소 검색";
  } else if (saveLabel) {
    placeholder = `${saveLabel}(으)로 등록할 장소 검색`;
  }

  const recentRows: ReactElement[] = [];
  for (const place of recents) {
    recentRows.push(
      <PlaceResultRow
        key={`${place.name}|${place.lat},${place.lng}`}
        place={place}
        onPress={() => selectPlace(place)}
      />,
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="뒤로 가기"
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>‹</Text>
        </Pressable>
        <View style={styles.searchBar}>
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
            <Pressable onPress={() => changeKeyword("")} accessibilityRole="button" accessibilityLabel="검색어 지우기">
              <Text style={styles.clearIcon}>✕</Text>
            </Pressable>
          )}
          <Text style={styles.searchIcon}>🔍</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {saveLabel !== "" && (
          <View style={styles.saveNotice}>
            <Text style={styles.saveNoticeText}>
              <Text style={styles.saveNoticeStrong}>{saveLabel}</Text> 주소로 등록할 장소를 검색해 선택하세요.
            </Text>
          </View>
        )}

        {!trimmed ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🕘 최근 검색</Text>
            {recents.length === 0 ? <Text style={styles.emptyText}>최근 검색한 목적지가 없어요.</Text> : recentRows}
          </View>
        ) : (
          <PlaceResults
            keyword={trimmed}
            results={results}
            isSearching={isSearching}
            hasSearchFailed={hasSearchFailed}
            isSearchUnavailable={isSearchUnavailable}
            onRetry={retry}
            onSelect={selectPlace}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
