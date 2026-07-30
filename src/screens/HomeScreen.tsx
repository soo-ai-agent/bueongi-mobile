import { useCallback, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Constants from 'expo-constants';
import { colors, radius, spacing } from '../theme';
import { NativeAdCard } from '../components/NativeAdCard';
import { loadRecentDestinations, loadSavedPlaces, setSavedPlace, setSelectedDestination, SAVED_PLACE_KEYS } from '../appData';
import type { SavedPlaces } from '../appData';
import type { NativeDestination, SavedPlace, SavedPlaceKey } from '../types';
import type { RootStackParamList } from '../navigationTypes';

/**
 * 앱 진입 화면(네이티브 Home) — 웹 `src/pages/Home.tsx`의 RN 이식.
 * 이전의 🦉 스플래시("안심 귀가 시작하기")를 대체하는 실 홈이다. 검색 트리거·자주 가는 장소(집/학교/회사)·
 * 최근 목적지·긴급 연락처 진입점을 제공한다. 데이터는 공유 저장소([appData])에서 읽고, 화면 포커스마다
 * 재조회해 경로선택으로 갱신된 최근 목적지가 즉시 반영되게 한다(useFocusEffect).
 *
 * 색·간격은 웹앱과 동일 토큰([theme])을 쓴다(root=slate-800, 카드=slate-700). 하단에는 웹 홈 자리표시자와
 * 짝이 되는 실제 네이티브 고급형 광고([NativeAdCard])를 배치한다(미로드 시 접힘).
 */

const extra = (Constants.expoConfig?.extra ?? {}) as { admobNativeId?: string };
const ADMOB_NATIVE_ID: string = extra.admobNativeId ?? '';

/** 자주 가는 장소 슬롯의 표시 정보(웹 quickPlaces의 아이콘/라벨/색 대응). */
const QUICK_PLACE_META: Record<SavedPlaceKey, { icon: string; label: string; color: string; bg: string }> = {
  home: { icon: '🏠', label: '집', color: colors.blue, bg: 'rgba(96,165,250,0.12)' },
  school: { icon: '🎓', label: '학교', color: colors.primary, bg: 'rgba(16,185,129,0.12)' },
  work: { icon: '💼', label: '회사', color: colors.amber, bg: 'rgba(251,191,36,0.12)' },
};

/** 자주 가는 장소가 유효한 목적지(이름/주소/좌표 완비)면 NativeDestination으로 변환한다(아니면 null). */
function savedPlaceToDestination(place: SavedPlace): NativeDestination | null {
  if (
    typeof place.name !== 'string' ||
    typeof place.address !== 'string' ||
    typeof place.lat !== 'number' ||
    typeof place.lng !== 'number'
  ) {
    return null;
  }
  return { name: place.name, address: place.address, lat: place.lat, lng: place.lng };
}

const EMPTY_SAVED_PLACES: SavedPlaces = {
  home: { name: null, address: null, lat: null, lng: null },
  school: { name: null, address: null, lat: null, lng: null },
  work: { name: null, address: null, lat: null, lng: null },
};

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const [savedPlaces, setSavedPlaces] = useState<SavedPlaces>(EMPTY_SAVED_PLACES);
  const [recents, setRecents] = useState<NativeDestination[]>([]);
  // 자주 가는 장소 관리 시트 대상(null=닫힘) — 잘못 등록해도 변경/해제할 수 있어야 한다.
  const [editKey, setEditKey] = useState<SavedPlaceKey | null>(null);

  // 화면 진입/복귀마다 공유 저장소를 재조회한다(경로선택으로 추가된 최근 목적지가 즉시 반영되게).
  useFocusEffect(
    useCallback(() => {
      let active = true;
      void Promise.all([loadSavedPlaces(), loadRecentDestinations()]).then(([places, loadedRecents]) => {
        if (active) {
          setSavedPlaces(places);
          setRecents(loadedRecents);
        }
      });
      return () => {
        active = false;
      };
    }, []),
  );

  // 자주 가는 장소 탭: 유효 목적지면 경로 비교로, 미설정이면 등록 모드로 장소 검색에 진입한다.
  const handleQuickPlace = async (key: SavedPlaceKey) => {
    const destination: NativeDestination | null = savedPlaceToDestination(savedPlaces[key]);
    if (destination) {
      await setSelectedDestination(destination);
      navigation.navigate('RouteComparison', { destination });
    } else {
      navigation.navigate('PlaceSearch', { saveAs: key });
    }
  };

  // 최근 목적지 탭 → 공유 저장소에 반영하고 경로 비교로 이동(PlaceSearch 선택과 동일 흐름).
  const handleRecent = async (destination: NativeDestination) => {
    await setSelectedDestination(destination);
    navigation.navigate('RouteComparison', { destination });
  };

  // 등록 해제 — 저장 실패(용량 등) 시 거짓 "해제됨" 금지, 비영속 사실을 정직 고지(Alert).
  const handleClearPlace = async () => {
    if (!editKey) {
      return;
    }
    const { persisted, savedPlaces: next } = await setSavedPlace(editKey, null);
    setSavedPlaces(next);
    if (!persisted) {
      Alert.alert('알림', '해제했지만 저장 공간 문제로 저장되지 않았어요. 앱을 다시 켜면 되돌아올 수 있어요.');
    }
    setEditKey(null);
  };

  const editingPlace: SavedPlace | null = editKey ? savedPlaces[editKey] : null;
  const editingMeta = editKey ? QUICK_PLACE_META[editKey] : null;

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* 헤더 — 브랜드(부엉이) + 긴급 연락처 */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.owlBox}>
              <Text style={styles.owlEmoji}>🦉</Text>
            </View>
            <View style={styles.brandText}>
              <Text style={styles.brandLabel}>부엉이 안심귀가</Text>
              <Text style={styles.brandTitle}>오늘도 안전하게{'\n'}모실게요.</Text>
            </View>
          </View>
          <Pressable
            onPress={() => navigation.navigate('EmergencyContacts')}
            accessibilityRole="button"
            accessibilityLabel="긴급 연락처 관리"
            style={({ pressed }) => [styles.emergencyButton, pressed && styles.pressed]}
          >
            <Text style={styles.emergencyIcon}>👥</Text>
          </Pressable>
        </View>

        {/* 검색 트리거 */}
        <Pressable
          onPress={() => navigation.navigate('PlaceSearch')}
          accessibilityRole="button"
          accessibilityLabel="장소 검색"
          style={({ pressed }) => [styles.searchTrigger, pressed && styles.pressed]}
        >
          <Text style={styles.searchIcon}>🔍</Text>
          <Text style={styles.searchPlaceholder}>어디로 가시나요?</Text>
        </Pressable>

        {/* 자주 가는 장소(집/학교/회사) */}
        <View style={styles.quickRow}>
          {SAVED_PLACE_KEYS.map((key) => {
            const meta = QUICK_PLACE_META[key];
            const isSet = savedPlaces[key].address != null;
            return (
              <View key={key} style={styles.quickCell}>
                <Pressable
                  onPress={() => handleQuickPlace(key)}
                  accessibilityRole="button"
                  accessibilityLabel={isSet ? `${meta.label}으로 안내` : `${meta.label} 등록하기`}
                  style={({ pressed }) => [styles.quickCard, !isSet && styles.quickCardUnset, pressed && styles.pressed]}
                >
                  <View style={[styles.quickIconWrap, isSet ? { backgroundColor: meta.bg } : styles.quickIconWrapUnset]}>
                    <Text style={styles.quickIcon}>{isSet ? meta.icon : '＋'}</Text>
                  </View>
                  <Text style={styles.quickLabel}>{meta.label}</Text>
                </Pressable>
                {/* 등록된 장소만 우상단 수정 버튼 노출 — 잘못 등록해도 변경/해제 가능(관리 시트). */}
                {isSet && (
                  <Pressable
                    onPress={() => setEditKey(key)}
                    accessibilityRole="button"
                    accessibilityLabel={`${meta.label} 수정`}
                    style={({ pressed }) => [styles.editBadge, pressed && styles.pressed]}
                  >
                    <Text style={styles.editBadgeIcon}>✎</Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>

        {/* 최근 목적지 — 3상태(비어 있으면 안내) */}
        <View style={styles.recentSection}>
          <Text style={styles.recentTitle}>🕘 최근 목적지</Text>
          <View style={styles.recentCard}>
            {recents.length === 0 ? (
              <Text style={styles.recentEmpty}>최근 목적지가 없어요.</Text>
            ) : (
              recents.map((place, index) => (
                <Pressable
                  key={`${place.name}|${place.lat},${place.lng}`}
                  onPress={() => handleRecent(place)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.recentRow, index > 0 && styles.recentRowDivider, pressed && styles.recentRowPressed]}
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
              ))
            )}
          </View>
        </View>

        {/* 홈 하단 광고 — 실 광고는 네이티브 앱에서만 렌더(미로드 시 접힘). */}
        <View style={styles.adSlot}>
          <NativeAdCard admobNativeId={ADMOB_NATIVE_ID} />
        </View>
      </ScrollView>

      {/* 자주 가는 장소 관리 시트 — 현재 등록 정보 + 변경/해제 */}
      <Modal
        visible={editKey != null}
        transparent
        animationType="slide"
        onRequestClose={() => setEditKey(null)}
      >
        <Pressable style={styles.sheetBackdrop} onPress={() => setEditKey(null)} accessibilityLabel="닫기">
          <Pressable style={styles.sheetPanel} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>{editingMeta ? `${editingMeta.label} 관리` : '관리'}</Text>
            {editingPlace && editingMeta && (
              <>
                <View style={styles.sheetPlaceRow}>
                  <View style={[styles.sheetPlaceIcon, { backgroundColor: editingMeta.bg }]}>
                    <Text style={styles.sheetPlaceIconText}>{editingMeta.icon}</Text>
                  </View>
                  <View style={styles.sheetPlaceBody}>
                    <Text style={styles.sheetPlaceName} numberOfLines={1}>
                      {editingPlace.name ?? editingMeta.label}
                    </Text>
                    {editingPlace.address != null && (
                      <Text style={styles.sheetPlaceAddress} numberOfLines={1}>
                        {editingPlace.address}
                      </Text>
                    )}
                  </View>
                </View>
                <Pressable
                  onPress={() => {
                    const key: SavedPlaceKey | null = editKey;
                    setEditKey(null);
                    if (key) {
                      navigation.navigate('PlaceSearch', { saveAs: key });
                    }
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.sheetPrimary, pressed && styles.pressed]}
                >
                  <Text style={styles.sheetPrimaryText}>✎ 다른 장소로 변경</Text>
                </Pressable>
                <Pressable
                  onPress={handleClearPlace}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.sheetSecondary, pressed && styles.pressed]}
                >
                  <Text style={styles.sheetSecondaryText}>🗑 등록 해제</Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },
  scrollContent: { paddingHorizontal: spacing(6), paddingBottom: spacing(6), gap: spacing(8) },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingTop: spacing(4), gap: spacing(3) },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(3), flex: 1, minWidth: 0 },
  owlBox: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  owlEmoji: { fontSize: 34 },
  brandText: { flex: 1, minWidth: 0 },
  brandLabel: { color: '#93c5fd', fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },
  brandTitle: { color: colors.text, fontSize: 24, fontWeight: '800', lineHeight: 30, marginTop: 2 },
  emergencyButton: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emergencyIcon: { fontSize: 20 },

  searchTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(3),
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.lg,
    paddingHorizontal: spacing(5),
    paddingVertical: spacing(5),
  },
  searchIcon: { fontSize: 20 },
  searchPlaceholder: { color: '#cbd5e1', fontSize: 18, flex: 1 },

  quickRow: { flexDirection: 'row', gap: spacing(4) },
  quickCell: { flex: 1, position: 'relative' },
  quickCard: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing(3),
    paddingVertical: spacing(5),
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.lg,
  },
  quickCardUnset: { borderStyle: 'dashed', borderColor: colors.textMuted },
  quickIconWrap: { width: 56, height: 56, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  quickIconWrapUnset: { backgroundColor: 'rgba(71,85,105,0.4)' },
  quickIcon: { fontSize: 24 },
  quickLabel: { color: '#e2e8f0', fontSize: 14, fontWeight: '600' },
  editBadge: {
    position: 'absolute',
    top: spacing(1),
    right: spacing(1),
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: 'rgba(71,85,105,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBadgeIcon: { color: '#cbd5e1', fontSize: 14 },

  recentSection: { gap: spacing(3) },
  recentTitle: { color: '#f1f5f9', fontSize: 16, fontWeight: '800', paddingHorizontal: spacing(1) },
  recentCard: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  recentEmpty: { color: colors.textDim, fontSize: 14, padding: spacing(5) },
  recentRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(4), padding: spacing(5) },
  recentRowDivider: { borderTopWidth: 1, borderTopColor: colors.panelSoft },
  recentRowPressed: { backgroundColor: colors.panelSoft },
  recentIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentIconText: { fontSize: 18 },
  recentBody: { flex: 1, minWidth: 0 },
  recentName: { color: '#f1f5f9', fontSize: 16, fontWeight: '600' },
  recentAddress: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  recentChevron: { color: colors.textDim, fontSize: 22, lineHeight: 22 },

  adSlot: { marginTop: spacing(-2) },

  pressed: { opacity: 0.85 },

  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.6)', justifyContent: 'flex-end' },
  sheetPanel: {
    backgroundColor: colors.bgElevated,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing(6),
    paddingTop: spacing(3),
    paddingBottom: spacing(8),
    gap: spacing(4),
  },
  sheetHandle: { alignSelf: 'center', width: 48, height: 6, borderRadius: radius.full, backgroundColor: colors.panelSoft },
  sheetTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  sheetPlaceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(4),
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.md,
    padding: spacing(4),
  },
  sheetPlaceIcon: { width: 48, height: 48, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  sheetPlaceIconText: { fontSize: 22 },
  sheetPlaceBody: { flex: 1, minWidth: 0 },
  sheetPlaceName: { color: colors.text, fontSize: 16, fontWeight: '800' },
  sheetPlaceAddress: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  sheetPrimary: { height: 56, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  sheetPrimaryText: { color: colors.primaryInk, fontSize: 16, fontWeight: '800' },
  sheetSecondary: { height: 48, borderRadius: radius.md, backgroundColor: colors.panelSoft, alignItems: 'center', justifyContent: 'center' },
  sheetSecondaryText: { color: '#e2e8f0', fontSize: 15, fontWeight: '700' },
});
