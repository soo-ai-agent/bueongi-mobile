import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { KakaoMapView, type MapMarker } from '../components/KakaoMapView';
import { colors, radius, spacing } from '../theme';
import type { RouteMapPoi, RouteOption } from '../types';
import type { RootStackParamList } from '../navigationTypes';

/**
 * 경로 상세(네이티브, 지도) — 웹 `src/pages/RouteDetail.tsx`의 RN 이식.
 * 선택한 경로의 실 경로선·거점 마커를 [KakaoMapView]로 그리고, 안전점수/근거/경로 주변 안심 시설을 표시한다.
 * (안전점수·시설 집계 근거는 백엔드가 준 값 그대로 — 프론트 재계산 없음.)
 *
 * '안심귀가 시작'은 네이티브 길안내([Navigation])로 선택 경로·출발지·목적지를 넘긴다 — 이제 WebView를 거치지 않는다.
 */

const FACILITY_ITEMS: { type: RouteMapPoi['type']; label: string }[] = [
  { type: 'cctv', label: 'CCTV' },
  { type: 'bell', label: '비상벨' },
  { type: 'safehouse', label: '안심집' },
  { type: 'police', label: '지구대' },
];

/** 실좌표를 가진 마커만 지도 마커로. */
function poiToMapMarker(poi: RouteMapPoi): MapMarker | null {
  if (typeof poi.lat !== 'number' || typeof poi.lng !== 'number') {
    return null;
  }
  return { lat: poi.lat, lng: poi.lng, type: poi.type };
}

function countMarkers(markers: RouteMapPoi[] | undefined, type: RouteMapPoi['type']): number {
  return (markers ?? []).filter((m) => m.type === type).length;
}

type Props = NativeStackScreenProps<RootStackParamList, 'RouteDetail'>;

export function RouteDetailScreen({ navigation, route }: Props) {
  // 하단 인셋은 시트 '바깥' 패딩이 아니라 '안쪽' 여백으로 넣는다 — 배경이 화면 맨 아래까지 닿게.
  const insets = useSafeAreaInsets();
  const { route: option, origin, destination } = route.params;

  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(() => {
    const fromRoute: MapMarker[] = (option.markers ?? [])
      .map(poiToMapMarker)
      .filter((marker): marker is MapMarker => marker !== null);
    if (fromRoute.length > 0) {
      return fromRoute;
    }
    return [
      { lat: origin.lat, lng: origin.lng, type: 'start' },
      { lat: destination.lat, lng: destination.lng, type: 'end' },
    ];
  }, [option.markers, origin, destination]);

  const totalFacilities: number = FACILITY_ITEMS.reduce((sum, f) => sum + countMarkers(option.markers, f.type), 0);
  const safehouseCount: number = countMarkers(option.markers, 'safehouse');
  const provenance = option.provenance;
  const overlapPercent: number =
    option.breakdown && option.breakdown.safePathOverlap > 0
      ? Math.round(option.breakdown.safePathOverlap * 100)
      : 0;

  const startNavigation = () => {
    // 네이티브 길안내로 선택 경로·출발지·목적지를 그대로 넘긴다(실시간 추적·위치 공유·이탈 재탐색·도착 감지).
    navigation.navigate('Navigation', { route: option, origin, destination });
  };

  return (
    <View style={styles.root}>
      <KakaoMapView center={origin} level={4} markers={mapMarkers} path={option.path} style={styles.map} />

      <SafeAreaView pointerEvents="box-none" style={styles.headerSafe} edges={['top']}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="뒤로 가기" style={styles.headerButton}>
            <Text style={styles.headerButtonText}>‹</Text>
          </Pressable>
        </View>
      </SafeAreaView>

      <View pointerEvents="box-none" style={styles.sheetSafe}>
        <View style={[styles.sheet, { paddingBottom: spacing(4) + insets.bottom }]}>
          <View style={styles.handle} />
          <ScrollView contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.endpointText} numberOfLines={1}>
              현재 위치 → {destination.name}
            </Text>

            <View style={styles.titleRow}>
              <Text style={styles.routeName}>{option.name}</Text>
              <Text style={styles.routeMeta}>
                <Text style={styles.routeTime}>{option.time}</Text> · {option.dist}
              </Text>
            </View>

            {typeof option.score === 'number' && (
              <View style={styles.scoreBadge}>
                <Text style={styles.scoreBadgeLabel}>안전 점수</Text>
                <Text style={styles.scoreBadgeValue}>{option.score}점</Text>
              </View>
            )}

            <View style={styles.facilityCard}>
              <View style={styles.facilityHeader}>
                <Text style={styles.facilityTitle}>경로 주변 안심 시설</Text>
                <Text style={styles.facilityTotal}>총 {totalFacilities}개</Text>
              </View>
              <View style={styles.facilityGrid}>
                {FACILITY_ITEMS.map((f) => (
                  <View key={f.type} style={styles.facilityCell}>
                    <Text style={styles.facilityCount}>{countMarkers(option.markers, f.type)}</Text>
                    <Text style={styles.facilityLabel}>{f.label}</Text>
                  </View>
                ))}
              </View>
              {safehouseCount > 0 && (
                <Text style={styles.facilityNote}>
                  ⓘ 여성안심지킴이집은 지정된 거점일 뿐 영업시간 정보가 없어요. 방문 전 운영 여부를 확인해 주세요.
                </Text>
              )}
              {overlapPercent > 0 && (
                <Text style={styles.overlapNote}>이 경로의 {overlapPercent}%가 지자체 안심귀갓길과 겹쳐요.</Text>
              )}
              {provenance && (
                <Text style={styles.provenanceNote}>
                  {provenance.origin}
                  {provenance.basedOn ? ` · 기준 ${provenance.basedOn}` : ''}
                </Text>
              )}
            </View>

            <Pressable
              onPress={startNavigation}
              accessibilityRole="button"
              style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}
            >
              <Text style={styles.startButtonText}>안심귀가 시작</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.panel },
  map: { ...StyleSheet.absoluteFillObject },
  headerSafe: { position: 'absolute', top: 0, left: 0, right: 0 },
  header: { paddingHorizontal: spacing(3), paddingTop: spacing(3) },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: 'rgba(30,41,59,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerButtonText: { color: '#e2e8f0', fontSize: 28, lineHeight: 28, fontWeight: '600' },
  // 일반 흐름의 마지막 자식으로 두고 root 의 justifyContent:'flex-end' 로 바닥에 붙인다.
  // (position:'absolute'+bottom:0 은 부모의 '측정된' 높이에 의존해, root 가 화면보다
  //  짧게 잡히는 환경에서 그만큼 떠버렸다.)
  sheetSafe: { width: '100%' },
  sheet: {
    maxHeight: '62%',
    backgroundColor: colors.panel,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 1,
    borderTopColor: colors.panelSoft,
    paddingBottom: spacing(4),
  },
  handle: { alignSelf: 'center', width: 48, height: 6, backgroundColor: colors.panelSoft, borderRadius: radius.full, marginTop: spacing(3) },
  sheetContent: { paddingHorizontal: spacing(6), paddingTop: spacing(3), gap: spacing(3) },
  endpointText: { color: colors.textDim, fontSize: 14, fontWeight: '600' },
  titleRow: { gap: spacing(1) },
  routeName: { color: colors.text, fontSize: 24, fontWeight: '800' },
  routeMeta: { color: '#cbd5e1', fontSize: 16, fontWeight: '600' },
  routeTime: { color: colors.blue },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2),
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(16,185,129,0.12)',
    borderRadius: radius.md,
    paddingHorizontal: spacing(3),
    paddingVertical: spacing(2),
  },
  scoreBadgeLabel: { color: colors.textDim, fontSize: 13 },
  scoreBadgeValue: { color: colors.primary, fontSize: 18, fontWeight: '800' },
  facilityCard: {
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.lg,
    padding: spacing(4),
    gap: spacing(3),
  },
  facilityHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  facilityTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  facilityTotal: { color: colors.textDim, fontSize: 14 },
  facilityGrid: { flexDirection: 'row', gap: spacing(2) },
  facilityCell: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.6)',
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.md,
    paddingVertical: spacing(3),
    alignItems: 'center',
    gap: 2,
  },
  facilityCount: { color: colors.text, fontSize: 18, fontWeight: '800' },
  facilityLabel: { color: colors.textDim, fontSize: 11, fontWeight: '600' },
  facilityNote: { color: colors.textDim, fontSize: 12, lineHeight: 18 },
  overlapNote: { color: '#cbd5e1', fontSize: 12, lineHeight: 18 },
  provenanceNote: { color: colors.textMuted, fontSize: 11, lineHeight: 16, borderTopWidth: 1, borderTopColor: colors.panelSoft, paddingTop: spacing(2) },
  startButton: {
    width: '100%',
    height: 60,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing(2),
  },
  startButtonText: { color: colors.primaryInk, fontSize: 18, fontWeight: '800' },
  pressed: { opacity: 0.85 },
});
