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
import { getStyleWhen } from "../../common/lib/styleWhen";
import type { NativeDestination, UserLocation } from "../../common/types/types";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { BASIC_MAP } from "../../map/enums/basicMap";
import type { MapRoutePlace } from "../../map/types/map";
import { useRecentDestinations } from "../../place/hooks/useRecentDestinations";
import { useHomeAddress } from "../../place/hooks/useHomeAddress";
import type { HomeAddress, RecentPlace } from "../../place/types/place";
import { LocationOffCard } from "../components/LocationOffCard";
import { HomeSheet } from "../components/HomeSheet";
import { HomeSearchLabel } from "../enums/homeSearch";
import { HOME_MAP_LEVEL } from "../enums/homeMap";
import { useDoubleBackExit } from "../hooks/useDoubleBackExit";
import { useHomeDestinations, type HomeDestinations } from "../hooks/useHomeDestinations";
import { useHomeMap } from "../hooks/useHomeMap";
import { useLocationNotice } from "../hooks/useLocationNotice";
import { getHomeInsets, type HomeInsets } from "../services/homeInsets";
import { isLocationPermissionOff, getLocationFailure, openAppSettings, type HomeMap } from "../services/homeMap";
import { getHomeRecents, getHomeShortcut, openHomeDestination, openHomeShortcut } from "../services/homeShortcut";
import type { HomeShortcut } from "../services/homeShortcut";
import { SEARCH_ICON_SIZE, styles } from "./HomeScreen.styles";

const SEARCH_ICON: ReactElement = <Icon name={IconName.SEARCH} size={SEARCH_ICON_SIZE} color={colors.textDim} />;

export function HomeScreen(): ReactElement {
  useDoubleBackExit();

  const userLocation: UserLocation = useUserLocation();
  const homeMap: HomeMap = useHomeMap(userLocation);
  const isPermissionOff: boolean = isLocationPermissionOff(userLocation);
  const failureMessage: string = getLocationFailure(userLocation);
  const needsNoLocationNotice: boolean = homeMap.isLocated || isPermissionOff;
  useLocationNotice(needsNoLocationNotice, failureMessage);
  const deviceDirection: number = useDeviceDirection();

  const destinations: HomeDestinations = useHomeDestinations(userLocation);
  const homeAddress: HomeAddress = useHomeAddress();
  const recents: RecentPlace[] = useRecentDestinations();
  const homeRecents: RecentPlace[] = getHomeRecents(recents);
  const shortcut: HomeShortcut = getHomeShortcut(homeAddress);

  const openPlace = (place: NativeDestination): void => {
    openHomeDestination(place, destinations.openRoute);
  };

  const openMarkerPlace = ({ name, address, lat, lng }: MapRoutePlace): void => {
    const place: NativeDestination = { name, address, lat, lng };
    openPlace(place);
  };

  const openShortcut = (): void => {
    openHomeShortcut(shortcut, { onGo: openPlace, onAdd: destinations.openHomeSetup });
  };

  const safeArea: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight: bottomBoxHeight, saveSheetHeight: measureBottomBox }: SheetInset = useSheetInset();
  const insets: HomeInsets = getHomeInsets(safeArea.bottom, bottomBoxHeight);

  return (
    <View style={styles.root}>
      <KakaoMapView
        {...BASIC_MAP}
        center={homeMap.center}
        level={HOME_MAP_LEVEL}
        markers={homeMap.markers}
        isCurrentLocationMoving={homeMap.isMoving}
        deviceDirection={deviceDirection}
        shouldShowLocationControls={homeMap.isLocated}
        locationControlsBottomInset={insets.locationControlsBottom}
        isMarkerCardAtBottom
        markerCardBottomInset={insets.markerCardBottom}
        onRouteToMarker={openMarkerPlace}
        style={[styles.mapFill, { bottom: insets.mapBottom }]}
      />

      <SafeAreaView style={styles.topOverlay} edges={["top"]} pointerEvents="box-none">
        <Pressable
          onPress={destinations.openPlaceSearch}
          accessibilityRole="button"
          accessibilityLabel={HomeSearchLabel.ACCESSIBILITY}
          style={({ pressed }: PressableStateCallbackType) => [
            styles.searchButton, getStyleWhen(pressed, styles.pressed),
          ]}
        >
          {SEARCH_ICON}
          <Text style={styles.searchButtonText}>{HomeSearchLabel.PLACEHOLDER}</Text>
        </Pressable>
        {isPermissionOff ? <LocationOffCard onOpenSettings={openAppSettings} /> : <></>}
      </SafeAreaView>

      <View style={[styles.bottomBox, { bottom: insets.bottomBoxInset }]} onLayout={measureBottomBox}>
        <HomeSheet
          shortcut={shortcut}
          recents={homeRecents}
          onOpenShortcut={openShortcut}
          onOpenRecent={openPlace}
          onOpenLegal={destinations.openLegal}
        />
        <AdBanner />
      </View>
    </View>
  );
}
