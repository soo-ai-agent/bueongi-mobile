import type { ReactElement } from "react";
import { colors } from "../../common/lib/theme";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { styles } from "./PlaceSearchScreen.styles";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { usePlaceSearchScreen } from "../hooks/usePlaceSearchScreen";
import type { PlaceSearchScreenState } from "../hooks/usePlaceSearchScreen";
import { PlaceResultRow } from "../components/PlaceResultRow";
import { PlaceResults } from "../components/PlaceResults";
import { PlaceSearchStatus } from "../enums/placeSearch";
import { placeKeyOf } from "../lib/placeKey";

type Props = NativeStackScreenProps<RootStackParamList, "PlaceSearch">;

export function PlaceSearchScreen({ navigation, route }: Props): ReactElement {
  const {
    keyword, changeKeyword, trimmedKeyword, placeholder, saveLabel, recents, results, searchStatus, retry, selectPlace
  }: PlaceSearchScreenState = usePlaceSearchScreen(route.params, {
    goToRouteComparisonWithOrigin: (origin) =>
      navigation.navigate("RouteComparison", { manualOrigin: origin }, { merge: true, pop: true }),
    goToConfirmLocation: (destination) => navigation.navigate("ConfirmLocation", { destination }),
    goToConfirmLocationWithOrigin: (destination, origin) =>
      navigation.navigate("ConfirmLocation", { destination, manualOrigin: origin }),
    goBack: () => navigation.goBack(),
  });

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

        {searchStatus === PlaceSearchStatus.KEYWORD_TOO_SHORT ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🕘 최근 검색</Text>
            {recents.length === 0 && <Text style={styles.emptyText}>최근 검색한 목적지가 없어요.</Text>}
            {recentRows}
          </View>
        ) : (
          <PlaceResults
            keyword={trimmedKeyword}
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
