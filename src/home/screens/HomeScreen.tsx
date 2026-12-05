import { useMemo, type ReactElement } from "react";
import { Image, Pressable, Text, View, type PressableStateCallbackType } from "react-native";
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { KakaoMapView } from "../../map/components/KakaoMapView";
import { BottomTabBar } from "../../common/components/layout/BottomTabBar";
import { TAB_BAR_HEIGHT } from "../../common/components/layout/BottomTabBar.styles";
import { AdBanner } from "../../common/components/ads/AdBanner";
import { useSheetInset, type SheetInset } from "../../common/hooks/useSheetInset";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import type { UserLocation } from "../../common/types/types";
import { AppTab } from "../../common/enums/navigation";
import { MapMarkerType } from "../../common/enums/map";
import { UserLocationStatus } from "../../common/enums/location";
import { spacing } from "../../common/lib/theme";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import type { MapMarker } from "../../common/types/map";
import type { RootStackParamList } from "../../common/types/navigationTypes";

import { DEFAULT_MAP_CENTER } from "../../map/enums/map";

import { HomeSavedPlaces } from "../components/HomeSavedPlaces";
import { useDoubleBackExit } from "../hooks/useDoubleBackExit";
import { useHomeDestinations, type HomeDestinations } from "../hooks/useHomeDestinations";
import { useDeviceDirection } from "../../common/hooks/useDeviceDirection";
import { useLocationFailureNotice } from "../hooks/useLocationFailureNotice";
import { HomeIntro } from "../enums/homeIntro";
import { styles } from "./HomeScreen.styles";

const HOME_MAP_LEVEL: number = 2;

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props): ReactElement {
  useDoubleBackExit();

  const userLocation: UserLocation = useUserLocation();
  useLocationFailureNotice(userLocation);
  const deviceDirection: number = useDeviceDirection();
  const { savedPlaces, selectSavedPlace, openPlaceSearch }: HomeDestinations = useHomeDestinations(
    navigation, userLocation,
  );
  const insets: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight: adHeight, measureSheet: measureAd }: SheetInset = useSheetInset();

  const isLocated: boolean = userLocation.status === UserLocationStatus.LOCATED;
  const markers: MapMarker[] = useMemo<MapMarker[]>(
    () =>
      userLocation.status === UserLocationStatus.LOCATED
        ? [{ ...userLocation.position, type: MapMarkerType.CURRENT_LOCATION }]
        : [],
    [userLocation],
  );

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={userLocation.status === UserLocationStatus.LOCATED ? userLocation.position : DEFAULT_MAP_CENTER}
        level={HOME_MAP_LEVEL}
        markers={markers}
        currentLocation={userLocation.status === UserLocationStatus.LOCATED ? userLocation.position : undefined}
        isCurrentLocationMoving={userLocation.status === UserLocationStatus.LOCATED && userLocation.isMoving}
        currentLocationBubbleTitle={HomeIntro.TITLE}
        currentLocationBubbleText={HomeIntro.TEXT}
        deviceDirection={deviceDirection}
        shouldShowLocationControls={isLocated}
        locationControlsBottomInset={insets.bottom + TAB_BAR_HEIGHT + adHeight + spacing(3)}
        style={styles.mapFill}
      />

      <SafeAreaView style={styles.topOverlay} edges={["top"]} pointerEvents="box-none">
        <View style={styles.topRow}>
          <Pressable
            onPress={openPlaceSearch}
            accessibilityRole="button"
            accessibilityLabel="장소 검색"
            style={({ pressed }: PressableStateCallbackType) => [styles.searchTrigger, pressed && styles.pressed]}
          >
            <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.searchOwl} />
            <Text style={styles.searchTriggerText}>어디로 가시나요?</Text>
            <View style={styles.searchIconWrap}>
              <Text style={styles.searchIcon}>🔍</Text>
            </View>
          </Pressable>
        </View>
        <HomeSavedPlaces savedPlaces={savedPlaces} onSelect={selectSavedPlace} />
      </SafeAreaView>

      <View style={[styles.adSlot, { bottom: insets.bottom + TAB_BAR_HEIGHT }]} onLayout={measureAd}>
        <AdBanner />
      </View>

      <BottomTabBar active={AppTab.HOME} />
    </View>
  );
}
