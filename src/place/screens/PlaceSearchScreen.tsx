import type { ReactElement } from "react";
import { colors } from "../../common/lib/theme";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { styles } from "./PlaceSearchScreen.styles";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { LatLng, NativeDestination } from "../../common/types/types";
import { usePlaceSearch } from "../hooks/usePlaceSearch";
import type { PlaceSearch } from "../hooks/usePlaceSearch";
import { useSearchKeyword } from "../hooks/useSearchKeyword";
import type { SearchKeyword } from "../hooks/useSearchKeyword";
import { useRecentDestinations } from "../hooks/useRecentDestinations";
import { useSelectPlace } from "../hooks/useSelectPlace";
import type { SaveAsTarget } from "../hooks/useSelectPlace";
import { PlaceResultRow } from "../components/PlaceResultRow";
import { PlaceResults } from "../components/PlaceResults";
import { placeKeyOf } from "../lib/placeKey";
import { searchPlaceholderOf } from "../services/placeSearch";

type Props = NativeStackScreenProps<RootStackParamList, "PlaceSearch">;

export function PlaceSearchScreen({ navigation, route }: Props): ReactElement {
  const currentOrigin: LatLng | undefined = route.params?.currentOrigin;
  const saveAs: SaveAsTarget | undefined = route.params?.saveAs;
  const isOriginSearch: boolean = Boolean(route.params?.isOriginSearch);

  const { keyword, changeKeyword }: SearchKeyword = useSearchKeyword(route.params?.keyword ?? "");
  const { results, searchStatus, retry }: PlaceSearch = usePlaceSearch(keyword);
  const recents: NativeDestination[] = useRecentDestinations();
  const selectPlace: (place: NativeDestination) => Promise<void> = useSelectPlace(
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
  const saveLabel: string = saveAs?.label ?? "";

  const recentRows: ReactElement[] = [];
  for (const place of recents) {
    recentRows.push(<PlaceResultRow key={placeKeyOf(place)} place={place} onPress={() => selectPlace(place)} />);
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
            placeholder={searchPlaceholderOf(isOriginSearch, saveLabel)}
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

        {trimmed === "" ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🕘 최근 검색</Text>
            {recents.length === 0 && <Text style={styles.emptyText}>최근 검색한 목적지가 없어요.</Text>}
            {recentRows}
          </View>
        ) : (
          <PlaceResults
            keyword={trimmed}
            results={results}
            searchStatus={searchStatus}
            onRetry={retry}
            onSelect={selectPlace}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
