import { useCallback, useState } from "react";
import { Pressable, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
  type EdgeInsets,
} from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as Location from "expo-location";
import { spacing } from "../theme";
import { styles } from "./HomeScreen.styles";

import { KakaoMapView } from "../components/KakaoMapView";
import { HomeContactPanel } from "../components/HomeContactPanel";
import {
  loadSavedPlaces,
  SAVED_PLACE_KEYS,
  setSelectedDestination,
  type SavedPlaces,
} from "../appData";
import { getCurrentOrigin } from "../location";
import type { RootStackParamList } from "../navigationTypes";
import {
  MapMarkerType,
  SavedPlaceKey,
  type LatLng,
  type SavedPlace,
} from "../types";
/** 현재 위치를 못 얻었을 때의 지도 중심 — 서울 도심(시청 인근). */
const DEFAULT_MAP_CENTER: LatLng = { lat: 37.5665, lng: 126.978 };

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

enum HomeTab {
  MAP = "map",
  CONTACTS = "contacts",
}

interface SavedPlaceShortcut {
  key: SavedPlaceKey;
  label: string;
  place: SavedPlace;
}

const SAVED_PLACE_LABELS: Record<SavedPlaceKey, string> = {
  [SavedPlaceKey.HOME]: "집",
  [SavedPlaceKey.SCHOOL]: "학교",
  [SavedPlaceKey.WORK]: "회사",
};

function savedPlaceShortcuts(savedPlaces: SavedPlaces): SavedPlaceShortcut[] {
  return SAVED_PLACE_KEYS.filter((key) => savedPlaces[key].name).map((key) => ({
    key,
    label: SAVED_PLACE_LABELS[key],
    place: savedPlaces[key],
  }));
}

export function HomeScreen({ navigation }: Props) {
  const insets: EdgeInsets = useSafeAreaInsets();
  // 위치 획득이 실패해도 홈은 그대로 쓸 수 있어야 한다(안전 앱).
  const [here, setHere] = useState<LatLng>(DEFAULT_MAP_CENTER);
  const [hasCurrentLocation, setHasCurrentLocation] = useState(false);
  const [heading, setHeading] = useState(0);
  const [shortcuts, setShortcuts] = useState<SavedPlaceShortcut[]>([]);
  const [isPlaceMenuOpen, setPlaceMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<HomeTab>(HomeTab.MAP);
  useFocusEffect(
    useCallback(() => {
      let active: boolean = true;
      let headingSubscription: Location.LocationSubscription | false = false;
      void getCurrentOrigin()
        .then((origin) => {
          if (active) {
            setHere(origin);
            setHasCurrentLocation(true);
          }
        })
        .catch(() => {
          // 권한 거부·타임아웃 — 기본 중심(서울 도심)을 그대로 쓴다.
        });
      void loadSavedPlaces().then((savedPlaces) => {
        if (active) {
          setShortcuts(savedPlaceShortcuts(savedPlaces));
        }
      });
      void Location.watchHeadingAsync((result) => {
        setHeading(
          result.trueHeading >= 0 ? result.trueHeading : result.magHeading,
        );
      })
        .then((subscription) => {
          if (active) {
            headingSubscription = subscription;
            return;
          }
          subscription.remove();
        })
        .catch(() => {});
      return () => {
        active = false;
        if (headingSubscription) {
          headingSubscription.remove();
        }
      };
    }, []),
  );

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
        {...(hasCurrentLocation && activeTab === HomeTab.MAP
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
          <Pressable
            onPress={() => setPlaceMenuOpen((open) => !open)}
            accessibilityRole="button"
            accessibilityLabel="자주 가는 장소 추가"
            style={({ pressed }) => [
              styles.addPlaceButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.addPlaceIcon}>＋</Text>
          </Pressable>
        </View>
        {isPlaceMenuOpen && (
          <View style={styles.placeMenu}>
            <Text style={styles.placeMenuTitle}>자주 가는 장소 추가</Text>
            <View style={styles.placeMenuActions}>
              {SAVED_PLACE_KEYS.map((key) => (
                <Pressable
                  key={key}
                  onPress={() => {
                    setPlaceMenuOpen(false);
                    navigation.navigate("PlaceSearch", { saveAs: key });
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.placeMenuButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.placeMenuButtonText}>
                    {SAVED_PLACE_LABELS[key]}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
        {shortcuts.length > 0 && (
          <View style={styles.shortcuts}>
            {shortcuts.map(({ key, label, place }) => (
              <Pressable
                key={key}
                onPress={async () => {
                  await setSelectedDestination(place);
                  navigation.navigate("RouteComparison", {
                    destination: place,
                    ...(hasCurrentLocation ? { manualOrigin: here } : {}),
                  });
                }}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.shortcutButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.shortcutLabel}>{label}</Text>
              </Pressable>
            ))}
          </View>
        )}
        <View style={styles.introduction} pointerEvents="none">
          <Text style={styles.introductionTitle}>안심 귀갓길 안내, 부엉이</Text>
          <Text style={styles.introductionText}>
            주변 안전시설을 살펴 더 밝고 안전한 길을 찾아드려요.
          </Text>
        </View>
      </SafeAreaView>
      {activeTab === HomeTab.CONTACTS && (
        <HomeContactPanel bottomInset={insets.bottom} />
      )}
      <SafeAreaView style={styles.bottomBarSafe} edges={["bottom"]}>
        <View style={styles.bottomBar}>
          <Pressable
            onPress={() => setActiveTab(HomeTab.MAP)}
            accessibilityRole="button"
            accessibilityState={{ selected: activeTab === HomeTab.MAP }}
            style={[
              styles.bottomBarItem,
              activeTab === HomeTab.MAP && styles.bottomBarItemActive,
            ]}
          >
            <Text
              style={
                activeTab === HomeTab.MAP
                  ? styles.bottomBarIconActive
                  : styles.bottomBarIcon
              }
            >
              ⌂
            </Text>
            <Text
              style={
                activeTab === HomeTab.MAP
                  ? styles.bottomBarTextActive
                  : styles.bottomBarText
              }
            >
              홈
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveTab(HomeTab.CONTACTS)}
            accessibilityRole="button"
            accessibilityLabel="긴급 연락처 관리"
            accessibilityState={{ selected: activeTab === HomeTab.CONTACTS }}
            style={({ pressed }) => [
              styles.bottomBarItem,
              activeTab === HomeTab.CONTACTS && styles.bottomBarItemActive,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={
                activeTab === HomeTab.CONTACTS
                  ? styles.bottomBarIconActive
                  : styles.bottomBarIcon
              }
            >
              👥
            </Text>
            <Text
              style={
                activeTab === HomeTab.CONTACTS
                  ? styles.bottomBarTextActive
                  : styles.bottomBarText
              }
            >
              긴급 연락처
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}
