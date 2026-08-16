import { Pressable, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
  type EdgeInsets,
} from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { spacing } from "../../lib/common/theme";
import { styles } from "./HomeScreen.styles";

import { KakaoMapView } from "../../components/common/KakaoMapView";
import { BottomTabBar } from "../../components/common/BottomTabBar";
import { AppTab } from "../../enums/route/navigation";
import { HomeShortcuts } from "../../components/home/HomeShortcuts";
import { setSelectedDestination } from "../../lib/common/appData";
import { useHomeScreen } from "../../hooks/home/useHomeScreen";
import type { RootStackParamList } from "../../types/route/navigationTypes";
import { MapMarkerType } from "../../enums/common/map";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  const insets: EdgeInsets = useSafeAreaInsets();
  const { here, hasCurrentLocation, heading, shortcuts } = useHomeScreen();

  return (
    <View style={styles.root}>
      {/* 지도 로드 실패여도 오버레이는 그대로 동작해야 한다(안전 앱). */}
      <KakaoMapView
        center={here}
        level={3}
        markers={
          hasCurrentLocation
            ? [{ ...here, type: MapMarkerType.CURRENT_LOCATION }]
            : []
        }
        {...(hasCurrentLocation
          ? {
              currentLocation: here,
              heading,
              showLocationControls: true,
              locationControlsBottomInset: insets.bottom + spacing(22),
            }
          : { showLocationControls: false })}
        style={styles.mapFill}
      />

      <SafeAreaView
        style={styles.topOverlay}
        edges={["top"]}
        pointerEvents="box-none"
      >
        <View style={styles.topRow}>
          <Pressable
            onPress={() =>
              navigation.navigate(
                "PlaceSearch",
                hasCurrentLocation ? { currentOrigin: here } : {},
              )
            }
            accessibilityRole="button"
            accessibilityLabel="장소 검색"
            style={({ pressed }) => [
              styles.searchTrigger,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.searchIconWrap}>
              <Text style={styles.searchIcon}>🔍</Text>
            </View>
            <Text style={styles.searchTriggerText}>어디로 가시나요?</Text>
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
        <View style={styles.introduction} pointerEvents="none">
          <Text style={styles.introductionTitle}>🦉 안심 귀갓길 안내, 부엉이</Text>
          <Text style={styles.introductionText}>
            주변 안전시설을 살펴 더 밝고 안전한 길을 찾아드려요.
          </Text>
        </View>
      </SafeAreaView>

      <BottomTabBar active={AppTab.HOME} />
    </View>
  );
}
