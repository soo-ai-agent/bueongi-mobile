import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { KakaoMapView, type MapMarker } from '../components/KakaoMapView';
import { colors, radius, spacing } from '../theme';
import { fetchSafeRoutes } from '../api/routes';
import { commitRecentDestination, loadSelectedDestination, setSelectedDestination } from '../appData';
import { getCurrentOrigin, getOriginErrorMessage } from '../location';
import type { LatLng, NativeDestination, RouteMapPoi, RouteOption, RouteType } from '../types';
import type { RootStackParamList } from '../navigationTypes';

/**
 * 경로 비교(네이티브, 지도) — 웹 `src/pages/RouteComparison.tsx`의 RN 이식.
 * origin=현재 위치(expo-location) 또는 직접 지정, destination=선택 목적지 → 백엔드 안심 라우팅 호출.
 * **안전점수·경로계산은 백엔드**(POST /api/routes/safe-compare)이고 여기선 결과(safe/main/fast + 안전점수)를 표시만 한다.
 * 경로 선택 시 recentDestinations에 반영하고 RouteDetail로 넘어간다.
 *
 * 3상태: 출발지 확인 전(위치 요청/직접 선택) / 로딩 / 에러(재시도) / 경로 목록.
 */

const MAX_MAP_COORDINATE: number = 180;

function hasValidCoordinates(dest: NativeDestination): boolean {
  return (
    Number.isFinite(dest.lat) &&
    Number.isFinite(dest.lng) &&
    Math.abs(dest.lat) <= 90 &&
    Math.abs(dest.lng) <= MAX_MAP_COORDINATE
  );
}

/** 실좌표(lat/lng)를 가진 마커만 지도 마커로 변환한다. */
function poiToMapMarker(poi: RouteMapPoi): MapMarker | null {
  if (typeof poi.lat !== 'number' || typeof poi.lng !== 'number') {
    return null;
  }
  return { lat: poi.lat, lng: poi.lng, type: poi.type };
}

type Props = NativeStackScreenProps<RootStackParamList, 'RouteComparison'>;

export function RouteComparisonScreen({ navigation, route }: Props) {
  // 하단 인셋은 시트 '바깥' 패딩이 아니라 '안쪽' 여백으로 넣는다 — 배경이 화면 맨 아래까지 닿게.
  const insets = useSafeAreaInsets();
  const [destination, setDestination] = useState<NativeDestination | null>(route.params?.destination ?? null);
  const [origin, setOrigin] = useState<LatLng | null>(route.params?.manualOrigin ?? null);
  const [originLoading, setOriginLoading] = useState(false);
  const [originError, setOriginError] = useState<string | null>(null);
  const [routeOptions, setRouteOptions] = useState<RouteOption[]>([]);
  const [routesLoading, setRoutesLoading] = useState(false);
  const [routesError, setRoutesError] = useState<string | null>(null);
  const [previewType, setPreviewType] = useState<RouteType>('safe');
  const [reloadNonce, setReloadNonce] = useState(0);

  const paramDestination: NativeDestination | null = route.params?.destination ?? null;
  const paramManualOrigin: LatLng | null = route.params?.manualOrigin ?? null;

  // 목적지가 파라미터로 안 왔으면(웹 브리지·직접 진입) 공유 저장소에서 복원한다.
  useEffect(() => {
    if (paramDestination) {
      setDestination(paramDestination);
      return;
    }
    let active = true;
    loadSelectedDestination().then((loaded) => {
      if (active && loaded) {
        setDestination(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, [paramDestination]);

  // '출발지 직접 선택'에서 돌아오면 manualOrigin이 파라미터로 들어온다.
  useEffect(() => {
    if (paramManualOrigin) {
      setOrigin(paramManualOrigin);
      setOriginError(null);
    }
  }, [paramManualOrigin]);

  const canRequestRoute = destination !== null && hasValidCoordinates(destination);

  useEffect(() => {
    if (!origin || !destination || !canRequestRoute) {
      setRouteOptions([]);
      setRoutesLoading(false);
      setRoutesError(null);
      return;
    }

    const controller: AbortController = new AbortController();
    let active = true;
    setRouteOptions([]);
    setRoutesLoading(true);
    setRoutesError(null);

    fetchSafeRoutes(origin, destination, { safetyPreference: 'safe', signal: controller.signal })
      .then((routes) => {
        if (!active) {
          return;
        }
        setRouteOptions(routes);
        if (routes.length === 0) {
          setRoutesError('경로를 찾지 못했어요. 잠시 후 다시 시도해 주세요.');
        }
      })
      .catch((error) => {
        if (!active || controller.signal.aborted) {
          return;
        }
        console.warn('[경로 비교 실패]', error);
        setRouteOptions([]);
        setRoutesError('경로를 불러올 수 없어요. 잠시 후 다시 시도해 주세요.');
      })
      .finally(() => {
        if (active && !controller.signal.aborted) {
          setRoutesLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [origin, destination, canRequestRoute, reloadNonce]);

  const requestOrigin = async () => {
    setOriginLoading(true);
    setOriginError(null);
    try {
      setOrigin(await getCurrentOrigin());
    } catch (error) {
      setOriginError(getOriginErrorMessage(error));
    } finally {
      setOriginLoading(false);
    }
  };

  const handleSelectRoute = async (option: RouteOption) => {
    if (!origin || !destination) {
      return;
    }
    await commitRecentDestination(destination);
    navigation.navigate('RouteDetail', { route: option, origin, destination });
  };

  const previewRoute: RouteOption | undefined = useMemo(() => {
    if (routeOptions.length === 0) {
      return undefined;
    }
    return routeOptions.find((r) => r.type === previewType) ?? routeOptions[0];
  }, [routeOptions, previewType]);

  const mapCenter: LatLng | null = origin ?? destination;

  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(() => {
    if (!destination) {
      return [];
    }
    const fromRoute: MapMarker[] = (previewRoute?.markers ?? [])
      .map(poiToMapMarker)
      .filter((marker): marker is MapMarker => marker !== null);
    if (fromRoute.length > 0) {
      return fromRoute;
    }
    // 백엔드 마커가 없으면(키 없는 폴백 등) 출발/도착만 표시한다.
    const fallback: MapMarker[] = [{ lat: destination.lat, lng: destination.lng, type: 'end' }];
    if (origin) {
      fallback.unshift({ lat: origin.lat, lng: origin.lng, type: 'start' });
    }
    return fallback;
  }, [previewRoute, destination, origin]);

  if (!destination) {
    return (
      <SafeAreaView style={styles.missingRoot} edges={['top', 'bottom']}>
        <Text style={styles.missingEmoji}>📍</Text>
        <Text style={styles.missingTitle}>목적지가 없어요</Text>
        <Text style={styles.missingDesc}>먼저 목적지를 검색해 주세요.</Text>
        <Pressable
          onPress={async () => {
            await setSelectedDestination(null);
            navigation.navigate('PlaceSearch');
          }}
          accessibilityRole="button"
          style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
        >
          <Text style={styles.ctaText}>목적지 검색하기</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.root}>
      {mapCenter && (
        <KakaoMapView center={mapCenter} level={5} markers={mapMarkers} path={previewRoute?.path} style={styles.map} />
      )}

      {/* 상단 헤더(뒤로가기 + 출발→목적지 요약) */}
      <SafeAreaView pointerEvents="box-none" style={styles.headerSafe} edges={['top']}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="뒤로 가기" style={styles.headerButton}>
            <Text style={styles.headerButtonText}>‹</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('PlaceSearch')}
            accessibilityRole="button"
            style={styles.endpointPill}
          >
            <Text style={styles.endpointText} numberOfLines={1}>
              {origin ? '현재 위치' : '출발지 미확인'} → {destination.name}
            </Text>
            <Text style={styles.endpointEdit}>변경</Text>
          </Pressable>
        </View>
      </SafeAreaView>

      {/* 하단 시트(경로 목록) */}
      <View pointerEvents="box-none" style={styles.sheetSafe}>
        <View style={[styles.sheet, { paddingBottom: spacing(4) + insets.bottom }]}>
          <View style={styles.handle} />
          <ScrollView contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
            {!origin ? (
              <View style={styles.originCard}>
                <Text style={styles.originTitle}>현재 위치 확인이 필요해요</Text>
                <Text style={styles.originDesc}>위치를 허용하면 선택한 목적지까지의 안심 경로를 요청할 수 있어요.</Text>
                {originError && <Text style={styles.errorText}>{originError}</Text>}
                <Pressable
                  onPress={requestOrigin}
                  disabled={originLoading}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.cta, pressed && styles.pressed, originLoading && styles.ctaDisabled]}
                >
                  {originLoading ? (
                    <ActivityIndicator size="small" color={colors.primaryInk} />
                  ) : (
                    <Text style={styles.ctaText}>현재 위치 확인</Text>
                  )}
                </Pressable>
                <Pressable
                  onPress={() => navigation.navigate('PlaceSearch', { asOrigin: true })}
                  accessibilityRole="button"
                  style={styles.linkButton}
                >
                  <Text style={styles.linkText}>위치가 안 잡히면, 출발지 직접 선택하기</Text>
                </Pressable>
              </View>
            ) : (
              <>
                {routesLoading && (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator size="small" color={colors.blue} />
                    <Text style={styles.loadingText}>실시간 경로를 불러오는 중입니다.</Text>
                  </View>
                )}
                {!routesLoading && routeOptions.length === 0 && (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorBoxText}>{routesError ?? '경로를 불러올 수 없어요.'}</Text>
                    <Pressable
                      onPress={() => setReloadNonce((n) => n + 1)}
                      accessibilityRole="button"
                      style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
                    >
                      <Text style={styles.retryButtonText}>다시 시도</Text>
                    </Pressable>
                  </View>
                )}
                {routeOptions.map((option) => (
                  <RouteOptionCard
                    key={option.id}
                    option={option}
                    active={option.type === previewType}
                    onPreview={() => setPreviewType(option.type)}
                    onOpenDetail={() => handleSelectRoute(option)}
                  />
                ))}
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

const FACILITY_LABELS: { type: RouteMapPoi['type']; label: string }[] = [
  { type: 'cctv', label: 'CCTV' },
  { type: 'bell', label: '비상벨' },
  { type: 'safehouse', label: '안심집' },
  { type: 'police', label: '지구대' },
];

function RouteOptionCard({
  option,
  active,
  onPreview,
  onOpenDetail,
}: {
  option: RouteOption;
  active: boolean;
  onPreview: () => void;
  onOpenDetail: () => void;
}) {
  const facilityCounts = FACILITY_LABELS.map((f) => ({
    label: f.label,
    count: (option.markers ?? []).filter((m) => m.type === f.type).length,
  })).filter((f) => f.count > 0);

  return (
    <Pressable
      onPress={onPreview}
      accessibilityRole="button"
      style={[styles.optionCard, active && styles.optionCardActive]}
    >
      <View style={styles.optionHeader}>
        <View style={styles.optionTitleWrap}>
          <Text style={[styles.optionName, active && styles.optionNameActive]}>{option.name}</Text>
          <Text style={styles.optionMeta}>
            {option.time} · {option.dist}
          </Text>
        </View>
        <Pressable
          onPress={onOpenDetail}
          accessibilityRole="button"
          accessibilityLabel={`${option.name} 경로 보기`}
          style={({ pressed }) => [styles.detailButton, pressed && styles.pressed]}
        >
          <Text style={styles.detailButtonText}>경로 보기</Text>
        </Pressable>
      </View>

      {typeof option.score === 'number' ? (
        <Text style={styles.scoreLine}>
          <Text style={styles.scoreLabel}>안전 점수 </Text>
          <Text style={styles.scoreValue}>{option.score}점</Text>
        </Text>
      ) : (
        option.tags.length > 0 && (
          <View style={styles.tagRow}>
            {option.tags.map((tag, i) => (
              <View key={i} style={styles.tag}>
                <Text style={styles.tagText}>{tag.text}</Text>
              </View>
            ))}
          </View>
        )
      )}

      {facilityCounts.length > 0 && (
        <View style={styles.facilityRow}>
          {facilityCounts.map((f) => (
            <View key={f.label} style={styles.facilityChip}>
              <Text style={styles.facilityChipText}>
                {f.label} {f.count}
              </Text>
            </View>
          ))}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.panel },
  map: { ...StyleSheet.absoluteFillObject },
  headerSafe: { position: 'absolute', top: 0, left: 0, right: 0 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing(2), paddingHorizontal: spacing(3), paddingTop: spacing(3) },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: 'rgba(30,41,59,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerButtonText: { color: '#e2e8f0', fontSize: 28, lineHeight: 28, fontWeight: '600' },
  endpointPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2),
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
    backgroundColor: 'rgba(30,41,59,0.92)',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.panelSoft,
  },
  endpointText: { flex: 1, color: colors.text, fontSize: 14, fontWeight: '700' },
  endpointEdit: { color: colors.blue, fontSize: 13, fontWeight: '700' },
  // 일반 흐름의 마지막 자식으로 두고 root 의 justifyContent:'flex-end' 로 바닥에 붙인다.
  // (position:'absolute'+bottom:0 은 부모의 '측정된' 높이에 의존해, root 가 화면보다
  //  짧게 잡히는 환경에서 그만큼 떠버렸다.)
  sheetSafe: { width: '100%' },
  sheet: {
    maxHeight: '58%',
    backgroundColor: colors.bgElevated,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: spacing(4),
  },
  handle: { alignSelf: 'center', width: 48, height: 6, backgroundColor: colors.panelSoft, borderRadius: radius.full, marginTop: spacing(3) },
  sheetContent: { paddingHorizontal: spacing(4), paddingTop: spacing(3), gap: spacing(3) },
  originCard: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.lg,
    padding: spacing(5),
    gap: spacing(2),
  },
  originTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  originDesc: { color: '#cbd5e1', fontSize: 14, lineHeight: 20 },
  errorText: { color: colors.rose, fontSize: 14, lineHeight: 20, marginTop: spacing(1) },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(2), paddingVertical: spacing(2) },
  loadingText: { color: colors.textDim, fontSize: 14 },
  errorBox: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.lg,
    padding: spacing(5),
    alignItems: 'center',
    gap: spacing(3),
  },
  errorBoxText: { color: colors.text, fontSize: 15, fontWeight: '600', textAlign: 'center' },
  retryButton: { backgroundColor: colors.blue, borderRadius: radius.md, paddingHorizontal: spacing(5), paddingVertical: spacing(3) },
  retryButtonText: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
  optionCard: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.lg,
    padding: spacing(4),
    gap: spacing(2),
  },
  optionCardActive: { borderColor: 'rgba(96,165,250,0.5)' },
  optionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing(3) },
  optionTitleWrap: { flex: 1, minWidth: 0 },
  optionName: { color: colors.text, fontSize: 18, fontWeight: '700' },
  optionNameActive: { color: colors.blue },
  optionMeta: { color: colors.textDim, fontSize: 14, marginTop: 2 },
  detailButton: { backgroundColor: colors.primary, borderRadius: radius.md, paddingHorizontal: spacing(4), paddingVertical: spacing(2) },
  detailButtonText: { color: colors.primaryInk, fontSize: 14, fontWeight: '800' },
  scoreLine: { marginTop: spacing(1) },
  scoreLabel: { color: colors.textDim, fontSize: 14 },
  scoreValue: { color: colors.primary, fontSize: 16, fontWeight: '800' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing(2), marginTop: spacing(1) },
  tag: { backgroundColor: colors.bgElevated, borderRadius: radius.sm, paddingHorizontal: spacing(2), paddingVertical: 4 },
  tagText: { color: '#cbd5e1', fontSize: 12, fontWeight: '600' },
  facilityRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing(2), marginTop: spacing(1) },
  facilityChip: { backgroundColor: 'rgba(71,85,105,0.5)', borderRadius: radius.sm, paddingHorizontal: spacing(2), paddingVertical: 4 },
  facilityChipText: { color: '#e2e8f0', fontSize: 11, fontWeight: '600' },
  cta: {
    width: '100%',
    height: 52,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing(2),
  },
  ctaDisabled: { opacity: 0.6 },
  ctaText: { color: colors.primaryInk, fontSize: 16, fontWeight: '800' },
  pressed: { opacity: 0.85 },
  linkButton: { alignItems: 'center', paddingVertical: spacing(2) },
  linkText: { color: colors.blue, fontSize: 14, fontWeight: '600', textDecorationLine: 'underline' },
  missingRoot: { flex: 1, backgroundColor: colors.bgElevated, alignItems: 'center', justifyContent: 'center', padding: spacing(8), gap: spacing(3) },
  missingEmoji: { fontSize: 48 },
  missingTitle: { color: colors.text, fontSize: 20, fontWeight: '800' },
  missingDesc: { color: colors.textDim, fontSize: 15, textAlign: 'center', marginBottom: spacing(4) },
});
