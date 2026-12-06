import type { ReactElement } from "react";
import { Image, Pressable, Text, View, type PressableStateCallbackType } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AdBanner } from "../../common/components/ads/AdBanner";
import { BottomTabBar } from "../../common/components/layout/BottomTabBar";
import { AppTab } from "../../common/enums/navigation";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { HomeSavedPlaces } from "../components/HomeSavedPlaces";
import { HomeIntro } from "../enums/homeIntro";
import { HomeSearchLabel } from "../enums/homeSearch";
import { HOME_MAP_LEVEL } from "../enums/homeMap";
import { useHomeScreen, type HomeScreenState } from "../hooks/useHomeScreen";
import { styles } from "./HomeScreen.styles";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props): ReactElement {
  const {
    homeMap, deviceDirection, registeredPlaces, selectSavedPlace, openPlaceSearch, adBottom, locationControlsBottom,
    measureAd
  }: HomeScreenState = useHomeScreen(navigation);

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
