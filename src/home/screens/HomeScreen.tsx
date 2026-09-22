import { Image, Pressable, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { spacing } from "../../common/lib/theme";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { styles } from "./HomeScreen.styles";

import { KakaoMapView } from "../../common/components/map/KakaoMapView";
import { BottomTabBar } from "../../common/components/layout/BottomTabBar";
import { TAB_BAR_HEIGHT } from "../../common/components/layout/BottomTabBar.styles";
import { AdBanner } from "../../common/components/ads/AdBanner";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import { AppTab } from "../../common/enums/navigation";
import { HomeShortcuts } from "../components/HomeShortcuts";
import { setSelectedDestination } from "../../common/lib/appData";
import { useHomeScreen } from "../hooks/useHomeScreen";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { MapMarkerType } from "../../common/enums/map";
import { HomeIntro } from "../enums/homeIntro";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  const insets: EdgeInsets = useSafeAreaInsets();
  const { here, hasCurrentLocation, heading, isMoving, shortcuts } = useHomeScreen();
  // 광고 높이만큼 지도 버튼을 올린다 — 광고가 버튼을 덮으면 현재 위치·나침반을 누를 수 없다.
  const { sheetHeight: adHeight, measureSheet: measureAd } = useSheetInset();

  return (
    <View style={styles.root}>
      {/* 지도 로드가 실패하면 KakaoMapView 가 사용자에게 알린다(조용한 실패 금지). 오버레이는 지도와 독립이라 긴급 기능은 계속 동작한다. */}
      <KakaoMapView
        center={here}
        level={2}
        markers={hasCurrentLocation ? [{ ...here, type: MapMarkerType.CURRENT_LOCATION }] : []}
        {...(hasCurrentLocation
          ? {
              currentLocation: here,
              currentLocationMoving: isMoving,
              currentLocationBubbleTitle: HomeIntro.TITLE,
              currentLocationBubbleText: HomeIntro.TEXT,
              heading,
              showLocationControls: true,
              locationControlsBottomInset: insets.bottom + TAB_BAR_HEIGHT + adHeight + spacing(3),
            }
          : { showLocationControls: false })}
        style={styles.mapFill}
      />

      <SafeAreaView style={styles.topOverlay} edges={["top"]} pointerEvents="box-none">
        <View style={styles.topRow}>
          <Pressable
            onPress={() =>
              navigation.navigate("PlaceSearch", hasCurrentLocation ? { currentOrigin: here } : {})
            }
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
        <HomeShortcuts
          shortcuts={shortcuts}
          onSelect={async (shortcut) => {
            await setSelectedDestination(shortcut.place);
            navigation.navigate("RouteComparison", {
              destination: shortcut.place,
              ...(hasCurrentLocation ? { manualOrigin: here } : {}),
            });
          }}
        />
      </SafeAreaView>

      {/* 광고는 하단 탭 바로 위 — 지도를 덮지 않는 좁은 띠 자리라 앵커 배너를 쓴다.
          탭 바가 절대 배치라 그 높이(spacing(22))만큼 띄워 겹치지 않게 한다. */}
      <View
        style={[styles.adSlot, { bottom: insets.bottom + TAB_BAR_HEIGHT }]}
        onLayout={measureAd}
      >
        <AdBanner />
      </View>

      <BottomTabBar active={AppTab.HOME} />
    </View>
  );
}
