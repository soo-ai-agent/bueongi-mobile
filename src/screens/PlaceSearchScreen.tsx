import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radius, spacing } from '../theme';
import { searchPlaces } from '../api/places';
import { loadRecentDestinations, setSavedPlace, setSelectedDestination } from '../appData';
import type { NativeDestination, SavedPlaceKey } from '../types';
import type { RootStackParamList } from '../navigationTypes';

/**
 * 장소검색(네이티브) — 웹 `src/pages/PlaceSearch.tsx`의 RN 이식.
 * 검색은 백엔드 `/api/places/search`를 쓴다(네이티브는 Kakao JS SDK 불가 → 웹 폴백 체인의 백엔드 경로).
 * 3상태: 로딩 / 에러(재시도) / 결과. 검색어가 없으면 최근 목적지를 보여준다.
 *
 * 진입 모드(웹과 동일):
 * - saveAs: 선택 결과를 자주 가는 장소(집/학교/회사)로 저장하고 복귀.
 * - asOrigin: 선택 결과를 출발지로 삼아 RouteComparison으로 복귀(위치가 안 잡힐 때 직접 지정).
 * - 기본: 목적지 선택 → appData에 저장하고 RouteComparison으로 이동.
 */

const SAVED_PLACE_LABELS: Record<SavedPlaceKey, string> = { home: '집', school: '학교', work: '회사' };

const SEARCH_DEBOUNCE_MS: number = 300;

type Props = NativeStackScreenProps<RootStackParamList, 'PlaceSearch'>;

export function PlaceSearchScreen({ navigation, route }: Props) {
  const saveAs: SavedPlaceKey | null = route.params?.saveAs ?? null;
  const asOrigin = Boolean(route.params?.asOrigin);
  const saveLabel: string | null = saveAs ? SAVED_PLACE_LABELS[saveAs] : null;

  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<NativeDestination[]>([]);
  const [recents, setRecents] = useState<NativeDestination[]>([]);
  const [searching, setSearching] = useState(false);
  // 실검색이 막혔을 때의 사용자 안내(있으면 에러 상태 + 재시도). 단순 무결과는 problem=null.
  const [problem, setProblem] = useState(false);
  // 재시도 트리거 — 값이 바뀌면 검색 effect가 다시 실행된다.
  const [retryNonce, setRetryNonce] = useState(0);

  const trimmed: string = keyword.trim();

  useEffect(() => {
    let active = true;
    loadRecentDestinations().then((loaded) => {
      if (active) {
        setRecents(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!trimmed) {
      setResults([]);
      setProblem(false);
      setSearching(false);
      return;
    }

    const controller: AbortController = new AbortController();
    let active = true;
    setSearching(true);
    setProblem(false);

    // 모바일 타이핑마다 백엔드를 때리지 않도록 디바운스 + 이전 요청 취소.
    const timer: NodeJS.Timeout = setTimeout(() => {
      searchPlaces(keyword, controller.signal)
        .then((found) => {
          if (!active) {
            return;
          }
          setResults(found);
          setProblem(false);
        })
        .catch((error) => {
          if (!active || controller.signal.aborted) {
            return;
          }
          console.warn('[장소검색 실패]', error);
          setResults([]);
          setProblem(true);
        })
        .finally(() => {
          if (active) {
            setSearching(false);
          }
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      active = false;
      controller.abort();
      clearTimeout(timer);
    };
  }, [keyword, trimmed, retryNonce]);

  const handleSelect = async (place: NativeDestination) => {
    if (asOrigin) {
      // 출발지 직접 지정: 선택 좌표를 RouteComparison에 돌려주고 복귀(기존 destination 파라미터는 유지).
      navigation.navigate({
        name: 'RouteComparison',
        params: { manualOrigin: { lat: place.lat, lng: place.lng } },
        merge: true,
      });
      return;
    }
    if (saveAs) {
      const { persisted } = await setSavedPlace(saveAs, place);
      if (!persisted) {
        Alert.alert('알림', '저장 공간이 부족해 장소를 저장하지 못했어요. 앱을 다시 켜면 사라질 수 있어요.');
      }
      navigation.goBack();
      return;
    }
    // 목적지 선택 → 공유 저장소에 반영하고 경로 비교로 이동.
    await setSelectedDestination(place);
    navigation.navigate('RouteComparison', { destination: place });
  };

  let searchPlaceholder: string;
  if (asOrigin) {
    searchPlaceholder = '출발지로 지정할 장소 검색';
  } else if (saveLabel) {
    searchPlaceholder = `${saveLabel}(으)로 등록할 장소 검색`;
  } else {
    searchPlaceholder = '장소, 버스, 지하철역 검색';
  }

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="뒤로 가기"
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>‹</Text>
        </Pressable>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            autoFocus
            placeholder={searchPlaceholder}
            placeholderTextColor={colors.textDim}
            value={keyword}
            onChangeText={setKeyword}
            returnKeyType="search"
            style={styles.searchInput}
          />
          {keyword.length > 0 && (
            <Pressable onPress={() => setKeyword('')} accessibilityRole="button" accessibilityLabel="검색어 지우기">
              <Text style={styles.clearIcon}>✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {saveLabel && (
          <View style={styles.saveNotice}>
            <Text style={styles.saveNoticeText}>
              <Text style={styles.saveNoticeStrong}>{saveLabel}</Text> 주소로 등록할 장소를 검색해 선택하세요.
            </Text>
          </View>
        )}

        {!trimmed ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🕘 최근 검색</Text>
            {recents.length === 0 ? (
              <Text style={styles.emptyText}>최근 검색한 목적지가 없어요.</Text>
            ) : (
              recents.map((place) => (
                <ResultRow key={`${place.name}|${place.lat},${place.lng}`} place={place} onPress={() => handleSelect(place)} />
              ))
            )}
          </View>
        ) : problem && results.length === 0 ? (
          <View style={styles.stateBox}>
            <Text style={styles.stateEmoji}>📍</Text>
            <Text style={styles.stateTitle}>검색 결과를 불러올 수 없어요</Text>
            <Text style={styles.stateDesc}>잠시 후 다시 시도하거나, 다른 검색어로 검색해 보세요.</Text>
            <Pressable
              onPress={() => setRetryNonce((n) => n + 1)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
            >
              <Text style={styles.retryButtonText}>↻ 다시 시도</Text>
            </Pressable>
          </View>
        ) : searching && results.length === 0 ? (
          <View style={styles.stateBox}>
            <ActivityIndicator size="small" color={colors.blue} />
            <Text style={styles.stateDesc}>장소를 검색하는 중이에요…</Text>
          </View>
        ) : results.length > 0 ? (
          <View style={styles.resultList}>
            {results.map((place) => (
              <ResultRow key={`${place.name}|${place.lat},${place.lng}`} place={place} onPress={() => handleSelect(place)} />
            ))}
          </View>
        ) : (
          <View style={styles.stateBox}>
            <Text style={styles.stateEmoji}>📍</Text>
            <Text style={styles.stateTitle}>'{trimmed}' 검색 결과가 없어요</Text>
            <Text style={styles.stateDesc}>다른 장소명이나 주소로 검색해 보세요.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ResultRow({ place, onPress }: { place: NativeDestination; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.resultRow, pressed && styles.resultRowPressed]}>
      <View style={styles.resultIcon}>
        <Text style={styles.resultIconText}>📍</Text>
      </View>
      <View style={styles.resultBody}>
        <Text style={styles.resultName}>{place.name}</Text>
        {place.address.length > 0 && <Text style={styles.resultAddress}>{place.address}</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2),
    paddingHorizontal: spacing(3),
    paddingVertical: spacing(3),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  backButtonText: { color: '#cbd5e1', fontSize: 32, lineHeight: 32, fontWeight: '600' },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2),
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing(3),
    height: 46,
  },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, color: colors.text, fontSize: 16, padding: 0 },
  clearIcon: { color: colors.textDim, fontSize: 16, paddingHorizontal: 4 },
  scrollContent: { paddingBottom: spacing(8) },
  saveNotice: {
    marginHorizontal: spacing(4),
    marginTop: spacing(4),
    backgroundColor: 'rgba(59,130,246,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.2)',
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
    borderRadius: radius.md,
  },
  saveNoticeText: { color: '#cbd5e1', fontSize: 14, lineHeight: 20 },
  saveNoticeStrong: { color: colors.blue, fontWeight: '700' },
  section: { padding: spacing(6), gap: spacing(2) },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: spacing(2) },
  emptyText: { color: colors.textDim, fontSize: 14, paddingVertical: spacing(4) },
  resultList: { paddingTop: spacing(1) },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(4),
    paddingHorizontal: spacing(5),
    paddingVertical: spacing(4),
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(51,65,85,0.5)',
  },
  resultRowPressed: { backgroundColor: colors.panel },
  resultIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultIconText: { fontSize: 18 },
  resultBody: { flex: 1 },
  resultName: { color: colors.text, fontSize: 16, fontWeight: '700' },
  resultAddress: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  stateBox: { alignItems: 'center', justifyContent: 'center', paddingTop: spacing(20), paddingHorizontal: spacing(8), gap: spacing(3) },
  stateEmoji: { fontSize: 36 },
  stateTitle: { color: colors.text, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  stateDesc: { color: colors.textDim, fontSize: 14, textAlign: 'center', lineHeight: 20 },
  retryButton: {
    marginTop: spacing(1),
    backgroundColor: colors.blue,
    borderRadius: radius.md,
    paddingHorizontal: spacing(5),
    paddingVertical: spacing(3),
  },
  retryButtonText: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
  pressed: { opacity: 0.85 },
});
