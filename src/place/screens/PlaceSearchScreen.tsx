import type { ReactElement } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { PressableStateCallbackType, StyleProp, ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { NativeDestination } from "../../common/types/types";
import { PlaceResults } from "../components/PlaceResults";
import { PlaceSearchLabel } from "../enums/placeSearch";
import { usePlaceKeyword, type PlaceKeyword } from "../hooks/usePlaceKeyword";
import { usePlaceSearch, type PlaceSearch } from "../hooks/usePlaceSearch";
import { usePlaceSelection } from "../hooks/usePlaceSelection";
import { useRecentDestinations } from "../hooks/useRecentDestinations";
import { placeSearchModeViewOf } from "../services/placeSearch";
import type { PlaceSearchModeView } from "../types/place";
import { BACK_ICON_SIZE, CLEAR_ICON_SIZE, NOTICE_ICON_SIZE, styles } from "./PlaceSearchScreen.styles";

type Props = NativeStackScreenProps<RootStackParamList, "PlaceSearch">;

const BACK_ICON: ReactElement = <Icon name={IconName.BACK} size={BACK_ICON_SIZE} color={colors.text} />;
const CLEAR_ICON: ReactElement = <Icon name={IconName.CLOSE} size={CLEAR_ICON_SIZE} color={colors.textDim} />;
const NOTICE_ICON: ReactElement = <Icon name={IconName.INFO} size={NOTICE_ICON_SIZE} color={colors.blue} />;

function barButtonStyleOf({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.barButton, pressed ? styles.pressed : null];
}

export function PlaceSearchScreen({ navigation, route }: Props): ReactElement {
  const goBack = (): void => navigation.goBack();
  const { placeholder, saveLabel, isSavingPlace, initialKeyword }: PlaceSearchModeView =
    placeSearchModeViewOf(route.params);
  const { keyword, trimmedKeyword, canClearKeyword, changeKeyword, clearKeyword }: PlaceKeyword =
    usePlaceKeyword(initialKeyword);
  const { results, searchStatus, retry, searchNow }: PlaceSearch = usePlaceSearch(trimmedKeyword);
  const recents: NativeDestination[] = useRecentDestinations();
  const selectPlace: (place: NativeDestination) => Promise<void> = usePlaceSelection(route.params, {
    goToRouteComparisonWithOrigin: (origin) =>
      navigation.navigate("RouteComparison", { origin }, { merge: true, pop: true }),
    goToConfirmLocation: (destination, origin) => navigation.navigate("ConfirmLocation", { destination, origin }),
    goBack,
  });

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.searchBar}>
        <Pressable
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel={PlaceSearchLabel.BACK}
          style={barButtonStyleOf}
        >
          {BACK_ICON}
        </Pressable>
        <TextInput
          autoFocus
          placeholder={placeholder}
          placeholderTextColor={colors.textDim}
          value={keyword}
          onChangeText={changeKeyword}
          onSubmitEditing={searchNow}
          returnKeyType="search"
          style={styles.searchInput}
        />
        {canClearKeyword ? (
          <Pressable
            onPress={clearKeyword}
            accessibilityRole="button"
            accessibilityLabel={PlaceSearchLabel.CLEAR_KEYWORD}
            style={barButtonStyleOf}
          >
            {CLEAR_ICON}
          </Pressable>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {isSavingPlace ? (
          <View style={styles.saveNotice}>
            {NOTICE_ICON}
            <Text style={styles.saveNoticeText}>
              <Text style={styles.saveNoticeStrong}>{saveLabel}</Text>
              {PlaceSearchLabel.SAVE_NOTICE}
            </Text>
          </View>
        ) : null}

        <PlaceResults
          keyword={trimmedKeyword}
          recents={recents}
          results={results}
          searchStatus={searchStatus}
          onRetry={retry}
          onSelect={selectPlace}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
