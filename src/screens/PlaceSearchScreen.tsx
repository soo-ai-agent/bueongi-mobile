import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors } from '../theme';
import { loadRecentDestinations, setSavedPlace, setSelectedDestination } from '../appData';
import type { NativeDestination, SavedPlaceKey } from '../types';
import type { RootStackParamList } from '../navigationTypes';
import { usePlaceSearch } from './usePlaceSearch';
import { styles } from './PlaceSearchScreen.styles';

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

type Props = NativeStackScreenProps<RootStackParamList, 'PlaceSearch'>;

export function PlaceSearchScreen({ navigation, route }: Props) {
  // null = 자주 가는 장소 저장 모드가 아님(일반 목적지 검색).
  const saveAs: SavedPlaceKey | null = route.params?.saveAs ?? null;
  const asOrigin = Boolean(route.params?.asOrigin);
  const saveLabel: string | null = saveAs ? SAVED_PLACE_LABELS[saveAs] : null;

  const [keyword, setKeyword] = useState('');
  const [recents, setRecents] = useState<NativeDestination[]>([]);

  const trimmed: string = keyword.trim();
  // 검색 호출·디바운스·취소는 화면 전용 훅으로 내린다(UI는 결과/로딩/문제만 읽는다).
  const { results, searching, problem, retry } = usePlaceSearch(keyword);

  useEffect(() => {
    let active: boolean = true;
    loadRecentDestinations().then((loaded) => {
      if (active) {
        setRecents(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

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
              onPress={retry}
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
