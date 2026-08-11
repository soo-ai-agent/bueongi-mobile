import { useEffect, useState } from "react";
import { colors } from "../theme";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { styles } from "./PlaceSearchScreen.styles";

import {
  loadRecentDestinations,
  setSavedPlace,
  setSelectedDestination,
} from "../appData";
import { SavedPlaceKey, type NativeDestination } from "../types";
import type { RootStackParamList } from "../navigationTypes";
import { usePlaceSearch } from "./usePlaceSearch";
import { PlaceResultRow, PlaceResults } from "../components/PlaceResults";
import { notify } from "../notify";
import { PlaceResultMessages } from "../enums/messages";
const SAVED_PLACE_LABELS: Record<SavedPlaceKey, string> = {
  [SavedPlaceKey.HOME]: "집",
  [SavedPlaceKey.SCHOOL]: "학교",
  [SavedPlaceKey.WORK]: "회사",
};

type Props = NativeStackScreenProps<RootStackParamList, "PlaceSearch">;

export function PlaceSearchScreen({ navigation, route }: Props) {
  const saveAs = route.params?.saveAs;
  const asOrigin = Boolean(route.params?.asOrigin);
  const currentOrigin = route.params?.currentOrigin;
  const saveLabel = saveAs ? SAVED_PLACE_LABELS[saveAs] : "";

  const [keyword, setKeyword] = useState("");
  const [recents, setRecents] = useState<NativeDestination[]>([]);

  const trimmed: string = keyword.trim();
  const { results, searching, problem, retry } = usePlaceSearch(keyword);

  useEffect(() => {
    let active: boolean = true;
    loadRecentDestinations().then((loaded) => {
      if (active) {
        setRecents(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSelect = async (place: NativeDestination) => {
    if (asOrigin) {
      navigation.navigate({
        name: "RouteComparison",
        params: { manualOrigin: { lat: place.lat, lng: place.lng } },
        merge: true,
      });
      return;
    }
    if (saveAs) {
      const { persisted } = await setSavedPlace(saveAs, place);
      if (!persisted) {
        notify.info(PlaceResultMessages.SAVE_FAILED);
      }
      navigation.goBack();
      return;
    }
    await setSelectedDestination(place);
    navigation.navigate("RouteComparison", {
      destination: place,
      ...(currentOrigin ? { manualOrigin: currentOrigin } : {}),
    });
  };

  let searchPlaceholder: string;
  if (asOrigin) {
    searchPlaceholder = "출발지로 지정할 장소 검색";
  } else if (saveLabel) {
    searchPlaceholder = `${saveLabel}(으)로 등록할 장소 검색`;
  } else {
    searchPlaceholder = "장소, 버스, 지하철역 검색";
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
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            autoFocus
            placeholder={searchPlaceholder}
            placeholderTextColor={colors.textDim}
            value={keyword}
            onChangeText={setKeyword}
            returnKeyType="search"
            style={styles.searchInput}
          />
          {keyword.length > 0 && (
            <Pressable
              onPress={() => setKeyword("")}
              accessibilityRole="button"
              accessibilityLabel="검색어 지우기"
            >
              <Text style={styles.clearIcon}>✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {saveLabel && (
          <View style={styles.saveNotice}>
            <Text style={styles.saveNoticeText}>
              <Text style={styles.saveNoticeStrong}>{saveLabel}</Text> 주소로
              등록할 장소를 검색해 선택하세요.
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
                  onPress={() => handleSelect(place)}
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
            onSelect={handleSelect}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
