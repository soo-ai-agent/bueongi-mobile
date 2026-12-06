import type { ReactElement } from "react";
import { Image, Pressable, Text, View, type PressableStateCallbackType } from "react-native";
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AdBanner } from "../../common/components/ads/AdBanner";
import { BottomTabBar } from "../../common/components/layout/BottomTabBar";
import { AppTab } from "../../common/enums/navigation";
import { useDeviceDirection } from "../../common/hooks/useDeviceDirection";
import { useSheetInset, type SheetInset } from "../../common/hooks/useSheetInset";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { UserLocation } from "../../common/types/types";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { useSavedPlaceList, type SavedPlaceList } from "../../place/hooks/useSavedPlaceList";
import { useSavedPlaceSelection } from "../../place/hooks/useSavedPlaceSelection";
import type { SavedPlace } from "../../place/types/place";
import { HomeSavedPlaces } from "../components/HomeSavedPlaces";
import { HomeIntro } from "../enums/homeIntro";
import { HomeSearchLabel } from "../enums/homeSearch";
import { HOME_MAP_LEVEL } from "../enums/homeMap";
import { useDoubleBackExit } from "../hooks/useDoubleBackExit";
import { useHomeDestinations, type HomeDestinations } from "../hooks/useHomeDestinations";
import { useHomeMap } from "../hooks/useHomeMap";
import { useLocationFailureNotice } from "../hooks/useLocationFailureNotice";
import { homeInsetsOf, type HomeInsets } from "../services/homeInsets";
import { locationFailureMessageOf, type HomeMap } from "../services/homeMap";
import { styles } from "./HomeScreen.styles";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props): ReactElement {
  useDoubleBackExit();

  const userLocation: UserLocation = useUserLocation();
  const homeMap: HomeMap = useHomeMap(userLocation);
  useLocationFailureNotice(homeMap.isLocated, locationFailureMessageOf(userLocation));
  const deviceDirection: number = useDeviceDirection();

  const { openRoute, openPlaceSearch }: HomeDestinations = useHomeDestinations(navigation, userLocation);
  const { registeredPlaces }: SavedPlaceList = useSavedPlaceList();
  const selectSavedPlace: (savedPlace: SavedPlace) => Promise<void> = useSavedPlaceSelection(openRoute);

  const safeArea: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight: adHeight, measureSheet: measureAd }: SheetInset = useSheetInset();
  const { adBottom, locationControlsBottom }: HomeInsets = homeInsetsOf(safeArea.bottom, adHeight);

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={homeMap.center}
        level={HOME_MAP_LEVEL}
        markers={homeMap.markers}
        isCurrentLocationMoving={homeMap.isMoving}
        currentLocationBubbleTitle={HomeIntro.TITLE}
        currentLocationBubbleText={HomeIntro.TEXT}
        deviceDirection={deviceDirection}
        shouldShowLocationControls={homeMap.isLocated}
        locationControlsBottomInset={locationControlsBottom}
        style={styles.mapFill}
      />

      <SafeAreaView style={styles.topOverlay} edges={["top"]} pointerEvents="box-none">
        <View style={styles.topRow}>
          <Pressable
            onPress={openPlaceSearch}
            accessibilityRole="button"
            accessibilityLabel={HomeSearchLabel.ACCESSIBILITY}
            style={({ pressed }: PressableStateCallbackType) => [styles.searchTrigger, pressed && styles.pressed]}
          >
            <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.searchOwl} />
            <Text style={styles.searchTriggerText}>{HomeSearchLabel.PLACEHOLDER}</Text>
            <View style={styles.searchIconWrap}>
              <Text style={styles.searchIcon}>{HomeSearchLabel.ICON}</Text>
            </View>
          </Pressable>
        </View>
        <HomeSavedPlaces savedPlaces={registeredPlaces} onSelect={selectSavedPlace} />
      </SafeAreaView>

      <View style={[styles.adSlot, { bottom: adBottom }]} onLayout={measureAd}>
        <AdBanner />
      </View>

      <BottomTabBar active={AppTab.HOME} />
    </View>
  );
}
