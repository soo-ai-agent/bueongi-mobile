import type { ReactElement } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import type { PressableStateCallbackType, StyleProp, ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors } from "../../common/lib/theme";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import type {
  CarriedOrigin, DestinationSelection, NativeDestination, RouteOrigin, UserLocation,
} from "../../common/types/types";
import { PlaceResults } from "../components/PlaceResults";
import { PlaceSearchLabel } from "../enums/placeSearch";
import { usePlaceKeyword, type PlaceKeyword } from "../hooks/usePlaceKeyword";
import { usePlaceSearch, type PlaceSearch } from "../hooks/usePlaceSearch";
import { usePlaceSelection } from "../hooks/usePlaceSelection";
import { getPlaceSearchModeView } from "../services/placeSearch";
import type { PlaceSearchModeView } from "../types/place";
import { BACK_ICON_SIZE, CLEAR_ICON_SIZE, styles } from "./PlaceSearchScreen.styles";

type Props = NativeStackScreenProps<RootStackParamList, "PlaceSearch">;

const BACK_ICON: ReactElement = <Icon name={IconName.BACK} size={BACK_ICON_SIZE} color={colors.text} />;
const CLEAR_ICON: ReactElement = <Icon name={IconName.CLOSE} size={CLEAR_ICON_SIZE} color={colors.textDim} />;

function getBarButtonStyle({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> {
  return [styles.barButton, getStyleWhen(pressed, styles.pressed)];
}

export function PlaceSearchScreen({ navigation, route }: Props): ReactElement {
  const goBack = (): void => navigation.goBack();
  const { placeholder, initialKeyword }: PlaceSearchModeView = getPlaceSearchModeView(route.params);
  const { keyword, trimmedKeyword, canClearKeyword, changeKeyword, clearKeyword }: PlaceKeyword =
    usePlaceKeyword(initialKeyword);
  const { results, searchStatus, retry, searchNow }: PlaceSearch = usePlaceSearch(trimmedKeyword);
  const userLocation: UserLocation = useUserLocation();
  const selectPlace: (place: NativeDestination) => Promise<void> = usePlaceSelection(route.params, {
    goToRouteComparisonWithOrigin: (origin: RouteOrigin) =>
      navigation.navigate("RouteComparison", { origin }, { merge: true, pop: true }),
    goToRouteComparison: (destination: NativeDestination, origin: CarriedOrigin) =>
      navigation.navigate("RouteComparison", { destination, origin }),
    goToHomeSetup: (destination: NativeDestination) => {
      const place: DestinationSelection = { isSelected: true, destination };
      navigation.navigate("HomeSetup", { place }, { merge: true, pop: true });
    },
  });

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.searchBar}>
        <Pressable
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel={PlaceSearchLabel.BACK}
          style={getBarButtonStyle}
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
            style={getBarButtonStyle}
          >
            {CLEAR_ICON}
          </Pressable>
        ) : (
          <></>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <PlaceResults
          keyword={trimmedKeyword}
          userLocation={userLocation}
          results={results}
          searchStatus={searchStatus}
          onRetry={retry}
          onSelect={selectPlace}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
