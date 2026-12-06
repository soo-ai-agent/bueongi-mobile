import type { ReactElement } from "react";
import { Pressable, Text, View, type PressableStateCallbackType } from "react-native";
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import { AdBanner } from "../../common/components/ads/AdBanner";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { useDeviceDirection } from "../../common/hooks/useDeviceDirection";
import { useSheetInset, type SheetInset } from "../../common/hooks/useSheetInset";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { colors } from "../../common/lib/theme";
import type { NativeDestination, UserLocation } from "../../common/types/types";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import type { MapRoutePlace } from "../../map/types/map";
import { useRecentDestinations } from "../../place/hooks/useRecentDestinations";
import { useHomeAddress } from "../../place/hooks/useHomeAddress";
import { selectDestination } from "../../place/services/placeSelection";
import type { HomeAddress, RecentPlace } from "../../place/types/place";
import { HomeLocationOffCard } from "../components/HomeLocationOffCard";
import { HomeSheet } from "../components/HomeSheet";
import { HomeSearchLabel } from "../enums/homeSearch";
import { HOME_MAP_LEVEL } from "../enums/homeMap";
import { useDoubleBackExit } from "../hooks/useDoubleBackExit";
import { useHomeDestinations, type HomeDestinations } from "../hooks/useHomeDestinations";
import { useHomeMap } from "../hooks/useHomeMap";
import { useLocationFailureNotice } from "../hooks/useLocationFailureNotice";
import { homeInsetsOf, type HomeInsets } from "../services/homeInsets";
import {
  isLocationPermissionOff, locationFailureMessageOf, openAppSettings, type HomeMap
} from "../services/homeMap";
import { homeRecentsOf, homeShortcutOf, openHomeShortcut, type HomeShortcut } from "../services/homeShortcut";
import { SEARCH_ICON_SIZE, styles } from "./HomeScreen.styles";

const SEARCH_ICON: ReactElement = <Icon name={IconName.SEARCH} size={SEARCH_ICON_SIZE} color={colors.textDim} />;

export function HomeScreen(): ReactElement {
  useDoubleBackExit();

  const userLocation: UserLocation = useUserLocation();
  const homeMap: HomeMap = useHomeMap(userLocation);
  const isPermissionOff: boolean = isLocationPermissionOff(userLocation);
  useLocationFailureNotice(homeMap.isLocated || isPermissionOff, locationFailureMessageOf(userLocation));
  const deviceDirection: number = useDeviceDirection();

  const { openRoute, openPlaceSearch, openHomeRegistration, openLegal }: HomeDestinations =
    useHomeDestinations(userLocation);
  const homeAddress: HomeAddress = useHomeAddress();
  const recents: RecentPlace[] = useRecentDestinations();
  const shortcut: HomeShortcut = homeShortcutOf(homeAddress);
  const openPlace = (place: NativeDestination): void => void selectDestination(place, openRoute);
  const openMarkerPlace = ({ name, address, lat, lng }: MapRoutePlace): void => openPlace({ name, address, lat, lng });
  const openShortcut = (): void => {
    openHomeShortcut(shortcut, { onGo: openPlace, onRegister: openHomeRegistration });
  };

  const safeArea: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight: dockHeight, measureSheet: measureDock }: SheetInset = useSheetInset();
  const { dockBottom, mapBottom, locationControlsBottom, markerCardBottom }: HomeInsets =
    homeInsetsOf(safeArea.bottom, dockHeight);

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={homeMap.center}
        level={HOME_MAP_LEVEL}
        markers={homeMap.markers}
        isCurrentLocationMoving={homeMap.isMoving}
        deviceDirection={deviceDirection}
        shouldShowLocationControls={homeMap.isLocated}
        locationControlsBottomInset={locationControlsBottom}
        isMarkerCardDocked
        markerCardBottomInset={markerCardBottom}
        onRouteToMarker={openMarkerPlace}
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
        {isPermissionOff ? <HomeLocationOffCard onOpenSettings={openAppSettings} /> : null}
      </SafeAreaView>

      <View style={[styles.dock, { bottom: dockBottom }]} onLayout={measureDock}>
        <HomeSheet
          shortcut={shortcut}
          recents={homeRecentsOf(recents)}
          onOpenShortcut={openShortcut}
          onOpenRecent={openPlace}
          onOpenLegal={openLegal}
        />
        <AdBanner />
      </View>
    </View>
  );
}
