import { Pressable, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { spacing } from "../../common/lib/theme";
import { styles } from "./HomeScreen.styles";

import { KakaoMapView } from "../../common/components/map/KakaoMapView";
import { BottomTabBar } from "../../common/components/layout/BottomTabBar";
import { AppTab } from "../../common/enums/navigation";
import { HomeShortcuts } from "../components/HomeShortcuts";
import { setSelectedDestination } from "../../common/lib/appData";
import { useHomeScreen } from "../hooks/useHomeScreen";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { MapMarkerType } from "../../common/enums/map";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  const insets: EdgeInsets = useSafeAreaInsets();
  const { here, hasCurrentLocation, heading, shortcuts } = useHomeScreen();

  return (
    <View style={styles.root}>
      {/* 지도 로드가 실패하면 KakaoMapView 가 사용자에게 알린다(조용한 실패 금지). 오버레이는 지도와 독립이라 긴급 기능은 계속 동작한다. */}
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
