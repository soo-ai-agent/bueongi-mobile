import type { ReactElement } from "react";
import { ScrollView, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors, PRESSED_OPACITY } from "../../common/lib/theme";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import type {
  GivenOrigin, DestinationPick, NativeDestination, RouteOrigin, UserLocation,
} from "../../common/types/types";
import { PlaceResults } from "../components/PlaceResults";
import { PlaceSearchLabel } from "../enums/placeSearch";
import { usePlaceKeyword, type PlaceKeyword } from "../hooks/usePlaceKeyword";
import { usePlaceSearch, type PlaceSearch } from "../hooks/usePlaceSearch";
import { usePlacePick } from "../hooks/usePlacePick";
import { getPlaceSearchModeView } from "../services/placeSearch";
import type { PlaceSearchModeView } from "../types/place";
import { BACK_ICON_SIZE, CLEAR_ICON_SIZE, styles } from "./PlaceSearchScreen.styles";

type Props = NativeStackScreenProps<RootStackParamList, "PlaceSearch">;

const BACK_ICON: ReactElement = <Icon name={IconName.BACK} size={BACK_ICON_SIZE} color={colors.text} />;
const CLEAR_ICON: ReactElement = <Icon name={IconName.CLOSE} size={CLEAR_ICON_SIZE} color={colors.textDim} />;

export function PlaceSearchScreen({ navigation, route }: Props): ReactElement {
  const goBack = (): void => navigation.goBack();
  const { placeholder, initialKeyword }: PlaceSearchModeView = getPlaceSearchModeView(route.params);
  const { keyword, trimmedKeyword, canClearKeyword, saveKeyword, clearKeyword }: PlaceKeyword =
    usePlaceKeyword(initialKeyword);
  const { results, searchStatus, tryAgain, findNow }: PlaceSearch = usePlaceSearch(trimmedKeyword);
  const userLocation: UserLocation = useUserLocation();
  const pickPlace: (place: NativeDestination) => Promise<void> = usePlacePick(route.params, {
    goToRouteCompareWithOrigin: (origin: RouteOrigin) =>
      navigation.navigate("RouteCompare", { origin }, { merge: true, pop: true }),
    goToRouteCompare: (destination: NativeDestination, origin: GivenOrigin) =>
      navigation.navigate("RouteCompare", { destination, origin }),
    goToHomeSetup: (destination: NativeDestination) => {
      const place: DestinationPick = { isPicked: true, destination };
      navigation.navigate("HomeSetup", { place }, { merge: true, pop: true });
    },
  });

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.searchBar}>
        <TouchableOpacity
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel={PlaceSearchLabel.BACK}
          activeOpacity={PRESSED_OPACITY}
          style={styles.barButton}
        >
          {BACK_ICON}
        </TouchableOpacity>
        <TextInput
          autoFocus
          placeholder={placeholder}
          placeholderTextColor={colors.textDim}
          value={keyword}
          onChangeText={saveKeyword}
          onSubmitEditing={findNow}
          returnKeyType="search"
          style={styles.searchInput}
        />
        {canClearKeyword ? (
          <TouchableOpacity
            onPress={clearKeyword}
            accessibilityRole="button"
            accessibilityLabel={PlaceSearchLabel.CLEAR_KEYWORD}
            activeOpacity={PRESSED_OPACITY}
            style={styles.barButton}
          >
            {CLEAR_ICON}
          </TouchableOpacity>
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
          onRetry={tryAgain}
          onPick={pickPlace}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
