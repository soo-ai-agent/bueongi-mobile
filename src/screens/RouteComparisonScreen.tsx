import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { KakaoMapView, type MapMarker } from '../components/KakaoMapView';
import { colors, spacing } from '../theme';
import { commitRecentDestination, loadSelectedDestination, setSelectedDestination } from '../appData';
import { getCurrentOrigin, getOriginErrorMessage } from '../location';
import type { LatLng, NativeDestination, RouteMapPoi, RouteOption, RouteType } from '../types';
import type { RootStackParamList } from '../navigationTypes';
import { useSafeRoutes } from './useSafeRoutes';
import { styles } from './RouteComparisonScreen.styles';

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
  const insets: EdgeInsets = useSafeAreaInsets();
  // null = 아직 목적지 미선택(직접 진입) → 아래에서 저장소 복원/검색 유도.
  const [destination, setDestination] = useState<NativeDestination | null>(route.params?.destination ?? null);
  // null = 아직 출발지 미확인(현재 위치 또는 직접 선택 전).
  const [origin, setOrigin] = useState<LatLng | null>(route.params?.manualOrigin ?? null);
  const [originLoading, setOriginLoading] = useState(false);
  // null = 위치 확인 에러 없음. 문자열 = 표시할 실패 사유.
  const [originError, setOriginError] = useState<string | null>(null);
  const [previewType, setPreviewType] = useState<RouteType>('safe');

  const paramDestination: NativeDestination | null = route.params?.destination ?? null;
  const paramManualOrigin: LatLng | null = route.params?.manualOrigin ?? null;

  // 목적지가 파라미터로 안 왔으면(웹 브리지·직접 진입) 공유 저장소에서 복원한다.
  useEffect(() => {
    if (paramDestination) {
      setDestination(paramDestination);
      return;
    }
    let active: boolean = true;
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
  // 경로 호출·취소·에러는 화면 전용 훅으로 내린다(UI는 목록/로딩/에러만 읽는다).
  const { routeOptions, routesLoading, routesError, reload } = useSafeRoutes(origin, destination, canRequestRoute);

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
                      onPress={reload}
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
