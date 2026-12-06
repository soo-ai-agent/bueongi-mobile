import type { ReactElement } from "react";
import { Image, Pressable, Text, View, type PressableStateCallbackType } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AdBanner } from "../../common/components/ads/AdBanner";
import { BottomTabBar } from "../../common/components/layout/BottomTabBar";
import { AppTab } from "../../common/enums/navigation";
import { useDeviceDirection } from "../../common/hooks/useDeviceDirection";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import type { UserLocation } from "../../common/types/types";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { HomeSavedPlaces } from "../components/HomeSavedPlaces";
import { HomeIntro } from "../enums/homeIntro";
import { HomeSearchLabel } from "../enums/homeSearch";
import { useDoubleBackExit } from "../hooks/useDoubleBackExit";
import { useHomeDestinations, type HomeDestinations } from "../hooks/useHomeDestinations";
import { useHomeInsets, type HomeInsets } from "../hooks/useHomeInsets";
import { useHomeMap } from "../hooks/useHomeMap";
import { useLocationFailureNotice } from "../hooks/useLocationFailureNotice";
import type { HomeMap } from "../services/homeMap";
import { styles } from "./HomeScreen.styles";

const HOME_MAP_LEVEL: number = 2;

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props): ReactElement {
  useDoubleBackExit();

  const userLocation: UserLocation = useUserLocation();
  useLocationFailureNotice(userLocation);
  const deviceDirection: number = useDeviceDirection();
  const { registeredPlaces, selectSavedPlace, openPlaceSearch }: HomeDestinations = useHomeDestinations(
    navigation, userLocation,
  );
  const { center, markers, isLocated, isMoving }: HomeMap = useHomeMap(userLocation);
  const { adBottom, locationControlsBottom, measureAd }: HomeInsets = useHomeInsets();

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={center}
        level={HOME_MAP_LEVEL}
        markers={markers}
        isCurrentLocationMoving={isMoving}
        currentLocationBubbleTitle={HomeIntro.TITLE}
        currentLocationBubbleText={HomeIntro.TEXT}
        deviceDirection={deviceDirection}
        shouldShowLocationControls={isLocated}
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
