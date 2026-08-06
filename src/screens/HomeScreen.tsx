import { useCallback, useState } from "react";
import { colors } from "../theme";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { styles } from "./HomeScreen.styles";
import { usePlaceSearch } from "./usePlaceSearch";

import { KakaoMapView } from "../components/KakaoMapView";
import { getCurrentOrigin } from "../location";
import { PlaceResults } from "../components/PlaceResults";
import { setSelectedDestination } from "../appData";
import type { NativeDestination } from "../types";
import type { RootStackParamList } from "../navigationTypes";
import type { LatLng } from "../types";
/** 현재 위치를 못 얻었을 때의 지도 중심 — 서울 도심(시청 인근). */
const DEFAULT_MAP_CENTER: LatLng = { lat: 37.5665, lng: 126.978 };

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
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

  // 검색 결과 선택 → 경로 비교로. 기존 PlaceSearch 의 일반 검색과 같은 흐름이다.
  const handleSelectSearched = async (destination: NativeDestination) => {
    await setSelectedDestination(destination);
    navigation.navigate("RouteComparison", { destination });
  };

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
    </View>
  );
}
