import { useCallback, useState } from "react";
import { colors } from "../theme";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { styles } from "./HomeScreen.styles";
import { usePlaceSearch } from "./usePlaceSearch";

import { NativeAdCard } from "../components/NativeAdCard";
import { KakaoMapView } from "../components/KakaoMapView";
import { getCurrentOrigin } from "../location";
import { PlaceResults } from "../components/PlaceResults";
import {
  loadRecentDestinations,
  loadSavedPlaces,
  setSavedPlace,
  setSelectedDestination,
  SAVED_PLACE_KEYS,
} from "../appData";
import type { SavedPlaces } from "../appData";
import {
  SavedPlaceKey,
  type NativeDestination,
  type SavedPlace,
} from "../types";
import type { RootStackParamList } from "../navigationTypes";
import type { LatLng } from "../types";
import { ADMOB_NATIVE_ID } from "../config";
const QUICK_PLACE_META: Record<
  SavedPlaceKey,
  { icon: string; label: string; color: string; bg: string }
> = {
  [SavedPlaceKey.HOME]: {
    icon: "🏠",
    label: "집",
    color: colors.blue,
    bg: "rgba(96,165,250,0.12)",
  },
  [SavedPlaceKey.SCHOOL]: {
    icon: "🎓",
    label: "학교",
    color: colors.primary,
    bg: "rgba(16,185,129,0.12)",
  },
  [SavedPlaceKey.WORK]: {
    icon: "💼",
    label: "회사",
    color: colors.amber,
    bg: "rgba(251,191,36,0.12)",
  },
};
function savedPlaceToDestination(
  place: SavedPlace,
): NativeDestination | undefined {
  if (!place.name || !place.address) {
    return undefined;
  }
  return {
    name: place.name,
    address: place.address,
    lat: place.lat,
    lng: place.lng,
  };
}

/** 현재 위치를 못 얻었을 때의 지도 중심 — 서울 도심(시청 인근). */
const DEFAULT_MAP_CENTER: LatLng = { lat: 37.5665, lng: 126.978 };

const EMPTY_SAVED_PLACES: SavedPlaces = {
  home: { name: "", address: "", lat: 0, lng: 0 },
  school: { name: "", address: "", lat: 0, lng: 0 },
  work: { name: "", address: "", lat: 0, lng: 0 },
};

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  const [savedPlaces, setSavedPlaces] =
    useState<SavedPlaces>(EMPTY_SAVED_PLACES);
  const [recents, setRecents] = useState<NativeDestination[]>([]);
  const [editKey, setEditKey] = useState<SavedPlaceKey>();
  // 목적지 검색을 홈에서 바로 받는다 — 예전에는 검색창이 PlaceSearch 로 가는 버튼이라
  // 타이핑까지 한 단계가 더 걸렸다. 등록·출발지 지정 모드는 여전히 PlaceSearch 가 담당한다.
  const [keyword, setKeyword] = useState<string>("");
  // 지도 중심으로 쓸 현재 위치. 실패해도 화면은 그대로 쓸 수 있어야 한다(안전 앱).
  const [here, setHere] = useState<LatLng>(DEFAULT_MAP_CENTER);
  const trimmed: string = keyword.trim();
  const { results, searching, problem, retry } = usePlaceSearch(keyword);
  useFocusEffect(
    useCallback(() => {
      let active: boolean = true;
      void Promise.all([loadSavedPlaces(), loadRecentDestinations()]).then(
        ([places, loadedRecents]) => {
          if (active) {
            setSavedPlaces(places);
            setRecents(loadedRecents);
          }
        },
      );
      return () => {
        active = false;
      };
    }, []),
  );
  useFocusEffect(
    useCallback(() => {
      let active: boolean = true;
      void getCurrentOrigin()
        .then((origin) => {
          if (active) {
            setHere(origin);
          }
        })
        .catch(() => {
          // 권한 거부·타임아웃 — 기본 중심(서울 도심)을 그대로 쓴다.
        });
      return () => {
        active = false;
      };
    }, []),
  );

  const handleQuickPlace = async (key: SavedPlaceKey) => {
    const destination = savedPlaceToDestination(savedPlaces[key]);
    if (destination) {
      await setSelectedDestination(destination);
      navigation.navigate("RouteComparison", { destination });
    } else {
      navigation.navigate("PlaceSearch", { saveAs: key });
    }
  };
  // 검색 결과 선택 → 경로 비교로. 기존 PlaceSearch 의 일반 검색과 같은 흐름이다.
  const handleSelectSearched = async (destination: NativeDestination) => {
    await setSelectedDestination(destination);
    navigation.navigate("RouteComparison", { destination });
  };

  const handleRecent = async (destination: NativeDestination) => {
    await setSelectedDestination(destination);
    navigation.navigate("RouteComparison", { destination });
  };
  const handleClearPlace = async () => {
    if (!editKey) {
      return;
    }
    const { persisted, savedPlaces: next } = await setSavedPlace(editKey);
    setSavedPlaces(next);
    if (!persisted) {
      Alert.alert(
        "알림",
        "해제했지만 저장 공간 문제로 저장되지 않았어요. 앱을 다시 켜면 되돌아올 수 있어요.",
      );
    }
    setEditKey(undefined);
  };

  const editingPlace = editKey ? savedPlaces[editKey] : undefined;
  const editingMeta = editKey ? QUICK_PLACE_META[editKey] : undefined;

  return (
    <View style={styles.root}>
      {/* 지도 = 홈의 배경. 로드 실패여도 아래 오버레이는 그대로 동작한다(안전 앱). */}
      <KakaoMapView center={here} style={styles.mapFill} />

      {/* 상단 오버레이 — 검색(주행동) + 긴급 연락처 */}
      <SafeAreaView
        style={styles.topOverlay}
        edges={["top"]}
        pointerEvents="box-none"
      >
        <View style={styles.topRow}>
          <View style={styles.searchTrigger}>
            <View style={styles.searchIconWrap}>
              <Text style={styles.searchIcon}>🔍</Text>
            </View>
            <TextInput
              accessibilityLabel="장소 검색"
              placeholder="어디로 가시나요?"
              placeholderTextColor={colors.textDim}
              value={keyword}
              onChangeText={setKeyword}
              style={styles.searchInput}
              returnKeyType="search"
            />
            {trimmed.length > 0 && (
              <Pressable
                onPress={() => setKeyword("")}
                accessibilityRole="button"
                accessibilityLabel="검색어 지우기"
                style={({ pressed }) => [pressed && styles.pressed]}
              >
                <Text style={styles.searchClear}>✕</Text>
              </Pressable>
            )}
          </View>
          <Pressable
            onPress={() => navigation.navigate("EmergencyContacts")}
            accessibilityRole="button"
            accessibilityLabel="긴급 연락처 관리"
            style={({ pressed }) => [
              styles.emergencyButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.emergencyIcon}>👥</Text>
          </Pressable>
        </View>
      </SafeAreaView>

      {/* 검색 중 — 결과가 지도를 덮는다(선택 즉시 다음 화면이라 지도를 볼 이유가 없다). */}
      {trimmed.length > 0 && (
        <View style={styles.searchOverlay}>
          <ScrollView keyboardShouldPersistTaps="handled">
            <PlaceResults
              keyword={trimmed}
              results={results}
              searching={searching}
              problem={problem}
              onRetry={retry}
              onSelect={handleSelectSearched}
            />
          </ScrollView>
        </View>
      )}

      {/* 하단 패널 — 자주 가는 곳·최근·광고. 검색 중에는 결과에 자리를 내준다. */}
      {trimmed.length === 0 && (
        <SafeAreaView style={styles.bottomPanel} edges={["bottom"]}>
          <View style={styles.sheetGrip} />
          <ScrollView
            contentContainerStyle={styles.panelContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.quickRow}>
              {SAVED_PLACE_KEYS.map((key) => {
                const meta = QUICK_PLACE_META[key];
                const isSet = Boolean(savedPlaces[key].address);
                return (
                  <View key={key} style={styles.quickCell}>
                    <Pressable
                      onPress={() => handleQuickPlace(key)}
                      accessibilityRole="button"
                      accessibilityLabel={
                        isSet
                          ? `${meta.label}으로 안내`
                          : `${meta.label} 등록하기`
                      }
                      style={({ pressed }) => [
                        styles.quickCard,
                        !isSet && styles.quickCardUnset,
                        pressed && styles.pressed,
                      ]}
                    >
                      <View
                        style={[
                          styles.quickIconWrap,
                          isSet
                            ? { backgroundColor: meta.bg }
                            : styles.quickIconWrapUnset,
                        ]}
                      >
                        <Text style={styles.quickIcon}>
                          {isSet ? meta.icon : "＋"}
                        </Text>
                      </View>
                      <Text style={styles.quickLabel}>{meta.label}</Text>
                    </Pressable>
                    {isSet && (
                      <Pressable
                        onPress={() => setEditKey(key)}
                        accessibilityRole="button"
                        accessibilityLabel={`${meta.label} 수정`}
                        style={({ pressed }) => [
                          styles.editBadge,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={styles.editBadgeIcon}>✎</Text>
                      </Pressable>
                    )}
                  </View>
                );
              })}
            </View>
            <View style={styles.recentSection}>
              <Text style={styles.recentTitle}>🕘 최근 목적지</Text>
              {recents.length === 0 && (
                <Text style={styles.recentEmpty}>최근 목적지가 없어요.</Text>
              )}
              {recents.length > 0 && (
                <View style={styles.recentCard}>
                  {recents.map((place, index) => (
                    <Pressable
                      key={`${place.name}|${place.lat},${place.lng}`}
                      onPress={() => handleRecent(place)}
                      accessibilityRole="button"
                      style={({ pressed }) => [
                        styles.recentRow,
                        index > 0 && styles.recentRowDivider,
                        pressed && styles.recentRowPressed,
                      ]}
                    >
                      <View style={styles.recentIcon}>
                        <Text style={styles.recentIconText}>📍</Text>
                      </View>
                      <View style={styles.recentBody}>
                        <Text style={styles.recentName} numberOfLines={1}>
                          {place.name}
                        </Text>
                        {place.address.length > 0 && (
                          <Text style={styles.recentAddress} numberOfLines={1}>
                            {place.address}
                          </Text>
                        )}
                      </View>
                      <Text style={styles.recentChevron}>›</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
            <View style={styles.adSlot}>
              <NativeAdCard admobNativeId={ADMOB_NATIVE_ID} />
            </View>
          </ScrollView>
        </SafeAreaView>
      )}
      <Modal
        visible={editKey !== undefined}
        transparent
        animationType="slide"
        onRequestClose={() => setEditKey(undefined)}
      >
        <Pressable
          style={styles.sheetBackdrop}
          onPress={() => setEditKey(undefined)}
          accessibilityLabel="닫기"
        >
          <Pressable style={styles.sheetPanel} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>
              {editingMeta ? `${editingMeta.label} 관리` : "관리"}
            </Text>
            {editingPlace && editingMeta && (
              <>
                <View style={styles.sheetPlaceRow}>
                  <View
                    style={[
                      styles.sheetPlaceIcon,
                      { backgroundColor: editingMeta.bg },
                    ]}
                  >
                    <Text style={styles.sheetPlaceIconText}>
                      {editingMeta.icon}
                    </Text>
                  </View>
                  <View style={styles.sheetPlaceBody}>
                    <Text style={styles.sheetPlaceName} numberOfLines={1}>
                      {editingPlace.name ?? editingMeta.label}
                    </Text>
                    {editingPlace.address && (
                      <Text style={styles.sheetPlaceAddress} numberOfLines={1}>
                        {editingPlace.address}
                      </Text>
                    )}
                  </View>
                </View>
                <Pressable
                  onPress={() => {
                    const key = editKey;
                    setEditKey(undefined);
                    if (key) {
                      navigation.navigate("PlaceSearch", { saveAs: key });
                    }
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.sheetPrimary,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.sheetPrimaryText}>
                    ✎ 다른 장소로 변경
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleClearPlace}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.sheetSecondary,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.sheetSecondaryText}>🗑 등록 해제</Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
