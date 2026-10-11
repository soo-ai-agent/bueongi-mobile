import { colors } from "../../common/lib/theme";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { styles } from "./PlaceSearchScreen.styles";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { usePlaceSearchScreen } from "../hooks/usePlaceSearchScreen";
import { PlaceResultRow } from "../components/PlaceResultRow";
import { PlaceResults } from "../components/PlaceResults";

type Props = NativeStackScreenProps<RootStackParamList, "PlaceSearch">;

export function PlaceSearchScreen({ navigation, route }: Props) {
  const currentOrigin = route.params?.currentOrigin;
  const {
    keyword, trimmed, changeKeyword, placeholder, saveLabel, results, recents, searching, problem,
    unavailable, retry, selectPlace
  } = usePlaceSearchScreen(
    {
      saveAs: route.params?.saveAs, asOrigin: Boolean(route.params?.asOrigin),
      initialKeyword: route.params?.keyword ?? ""
    },
    {
      goToRouteComparisonWithOrigin: (origin) =>
        navigation.navigate({
          name: "RouteComparison", params: { manualOrigin: origin }, merge: true
        }),
      goToConfirmLocation: (destination) =>
        navigation.navigate("ConfirmLocation", {
          destination,
          ...(currentOrigin ? { manualOrigin: currentOrigin } : {}),
        }),
      goBack: () => navigation.goBack(),
    },
  );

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
            <Pressable
              onPress={() => changeKeyword("")}
              accessibilityRole="button"
              accessibilityLabel="검색어 지우기"
            >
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
            unavailable={unavailable}
            onRetry={retry}
            onSelect={selectPlace}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
