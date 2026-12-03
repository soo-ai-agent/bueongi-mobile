import { Image, Pressable, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { KakaoMapView } from "../../map/components/KakaoMapView";
import { BottomTabBar } from "../../common/components/layout/BottomTabBar";
import { TAB_BAR_HEIGHT } from "../../common/components/layout/BottomTabBar.styles";
import { AdBanner } from "../../common/components/ads/AdBanner";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { AppTab } from "../../common/enums/navigation";
import { MapMarkerType } from "../../common/enums/map";
import { spacing } from "../../common/lib/theme";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import type { LatLng } from "../../common/types/types";
import type { MapMarker } from "../../common/types/map";
import type { RootStackParamList } from "../../common/types/navigationTypes";

import { useSavedPlaces, type SavedPlaces } from "../../place/hooks/useSavedPlaces";

import { HomeSavedPlaces } from "../components/HomeSavedPlaces";
import { useDoubleBackExit } from "../hooks/useDoubleBackExit";
import { useDeviceDirection } from "../../common/hooks/useDeviceDirection";
import { useLocationFailureNotice } from "../hooks/useLocationFailureNotice";
import { useLocationPermissionOnHome } from "../hooks/useLocationPermissionOnHome";
import { HomeIntro } from "../enums/homeIntro";
import { styles } from "./HomeScreen.styles";

const DEFAULT_MAP_CENTER: LatLng = { lat: 37.5665, lng: 126.978 };

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  useDoubleBackExit();

  const isLocationGranted: boolean = useLocationPermissionOnHome();
  const { position, isMoving, error } = useUserLocation(isLocationGranted);
  useLocationFailureNotice(position, error, isLocationGranted);
  const deviceDirection: number = useDeviceDirection();
  const { savedPlaces, selectSavedPlace }: SavedPlaces = useSavedPlaces((place) => {
    if (position) {
      navigation.navigate("RouteComparison", { destination: place, manualOrigin: position });
    } else {
      navigation.navigate("RouteComparison", { destination: place });
    }
  });
  const insets: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight: adHeight, measureSheet: measureAd } = useSheetInset();

  const here: LatLng = position ?? DEFAULT_MAP_CENTER;
  const hasCurrentLocation: boolean = position !== undefined;

  // 현재 위치를 잡았을 때만 지도에 현재위치 마커를 올린다.
  let markers: MapMarker[] = [];
  if (position) {
    markers = [{ ...position, type: MapMarkerType.CURRENT_LOCATION }];
  }

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={here}
        level={2}
        markers={markers}
        currentLocation={hasCurrentLocation ? here : undefined}
        isCurrentLocationMoving={isMoving}
        currentLocationBubbleTitle={HomeIntro.TITLE}
        currentLocationBubbleText={HomeIntro.TEXT}
        deviceDirection={deviceDirection}
        shouldShowLocationControls={hasCurrentLocation}
        locationControlsBottomInset={insets.bottom + TAB_BAR_HEIGHT + adHeight + spacing(3)}
        style={styles.mapFill}
      />

      <SafeAreaView style={styles.topOverlay} edges={["top"]} pointerEvents="box-none">
        <View style={styles.topRow}>
          <Pressable
            onPress={() => navigation.navigate("PlaceSearch", hasCurrentLocation ? { currentOrigin: here } : {})}
            accessibilityRole="button"
            accessibilityLabel="장소 검색"
            style={({ pressed }) => [styles.searchTrigger, pressed && styles.pressed]}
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
