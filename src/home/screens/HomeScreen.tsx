import type { ReactElement } from "react";
import { Pressable, Text, View, type PressableStateCallbackType } from "react-native";
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import { AdBanner } from "../../common/components/ads/AdBanner";
import { Icon } from "../../common/components/Icon";
import { BottomTabBar } from "../../common/components/layout/BottomTabBar";
import { IconName } from "../../common/enums/icon";
import { AppTab } from "../../common/enums/navigation";
import { useDeviceDirection } from "../../common/hooks/useDeviceDirection";
import { useSheetInset, type SheetInset } from "../../common/hooks/useSheetInset";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { colors } from "../../common/lib/theme";
import type { NativeDestination, UserLocation } from "../../common/types/types";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { useRecentDestinations } from "../../place/hooks/useRecentDestinations";
import { useSavedPlaceList, type SavedPlaceList } from "../../place/hooks/useSavedPlaceList";
import { selectDestination, selectSavedPlace } from "../../place/services/placeSelection";
import type { SavedPlace } from "../../place/types/place";
import { HomeSavedPlaces } from "../components/HomeSavedPlaces";
import { HomeSheet } from "../components/HomeSheet";
import { HomeIntro } from "../enums/homeIntro";
import { HomeSearchLabel } from "../enums/homeSearch";
import { HOME_MAP_LEVEL } from "../enums/homeMap";
import { useDoubleBackExit } from "../hooks/useDoubleBackExit";
import { useHomeDestinations, type HomeDestinations } from "../hooks/useHomeDestinations";
import { useHomeMap } from "../hooks/useHomeMap";
import { useLocationFailureNotice } from "../hooks/useLocationFailureNotice";
import { homeInsetsOf, type HomeInsets } from "../services/homeInsets";
import { locationFailureMessageOf, type HomeMap } from "../services/homeMap";
import { homeRecentsOf, homeShortcutsOf, openHomeShortcut, type HomeShortcuts } from "../services/homeShortcut";
import { SEARCH_ICON_SIZE, styles } from "./HomeScreen.styles";

const SEARCH_ICON: ReactElement = <Icon name={IconName.SEARCH} size={SEARCH_ICON_SIZE} color={colors.textDim} />;

export function HomeScreen(): ReactElement {
  useDoubleBackExit();

  const userLocation: UserLocation = useUserLocation();
  const homeMap: HomeMap = useHomeMap(userLocation);
  useLocationFailureNotice(homeMap.isLocated, locationFailureMessageOf(userLocation));
  const deviceDirection: number = useDeviceDirection();

  const { openRoute, openPlaceSearch, openPlaceRegistration }: HomeDestinations = useHomeDestinations(userLocation);
  const { savedPlaces }: SavedPlaceList = useSavedPlaceList();
  const recents: NativeDestination[] = useRecentDestinations();
  const { primary, others }: HomeShortcuts = homeShortcutsOf(savedPlaces);
  const openSavedPlace = (savedPlace: SavedPlace): void => void selectSavedPlace(savedPlace, openRoute);
  const openRecent = (place: NativeDestination): void => void selectDestination(place, openRoute);
  const openShortcut = (): void => {
    openHomeShortcut(primary, { onGo: openSavedPlace, onRegister: openPlaceRegistration });
  };

  const safeArea: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight: dockHeight, measureSheet: measureDock }: SheetInset = useSheetInset();
  const { dockBottom, mapBottom, locationControlsBottom }: HomeInsets = homeInsetsOf(safeArea.bottom, dockHeight);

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
        style={[styles.mapFill, { bottom: mapBottom }]}
      />

      <SafeAreaView style={styles.topOverlay} edges={["top"]} pointerEvents="box-none">
        <Pressable
          onPress={openPlaceSearch}
          accessibilityRole="button"
          accessibilityLabel={HomeSearchLabel.ACCESSIBILITY}
          style={({ pressed }: PressableStateCallbackType) => [styles.searchTrigger, pressed ? styles.pressed : null]}
        >
          {SEARCH_ICON}
          <Text style={styles.searchTriggerText}>{HomeSearchLabel.PLACEHOLDER}</Text>
        </Pressable>
        <HomeSavedPlaces savedPlaces={others} onSelect={openSavedPlace} />
      </SafeAreaView>

      <View style={[styles.dock, { bottom: dockBottom }]} onLayout={measureDock}>
        <HomeSheet
          shortcut={primary}
          recents={homeRecentsOf(recents)}
          onOpenShortcut={openShortcut}
          onOpenRecent={openRecent}
        />
        <AdBanner />
      </View>

      <BottomTabBar active={AppTab.HOME} />
    </View>
  );
}
