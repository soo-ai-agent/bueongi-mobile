import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { KakaoMapView } from '../components/KakaoMapView';
import { colors, radius, spacing } from '../theme';
import type { RootStackParamList } from '../navigationTypes';

/**
 * 목적지 확인(네이티브, 지도) — 웹 `src/pages/ConfirmLocation.tsx`의 RN 이식.
 * 지도로 목적지를 확인하고 '안심 경로 보기'로 넘어간다. 지도는 기존 [KakaoMapView] 컴포넌트를 재사용한다.
 *
 * destination이 없으면(직접 진입) 검색으로 되돌리는 안내를 띄운다(웹 MissingDestinationNotice 대응).
 * '안심 경로 보기'는 네이티브 [RouteComparison], '목적지 검색'은 네이티브 [PlaceSearch]로 직결한다(WebView 미경유).
 */

type Props = NativeStackScreenProps<RootStackParamList, 'ConfirmLocation'>;

export function ConfirmLocationScreen({ navigation, route }: Props) {
  // 하단 인셋은 시트 '바깥' 패딩이 아니라 '안쪽' 여백으로 넣는다 — 배경이 화면 맨 아래까지 닿게.
  const insets = useSafeAreaInsets();
  const destination = route.params?.destination ?? null;

  if (!destination) {
    return (
      <SafeAreaView style={styles.missingRoot} edges={['top', 'bottom']}>
        <Text style={styles.missingEmoji}>📍</Text>
        <Text style={styles.missingTitle}>목적지가 없어요</Text>
        <Text style={styles.missingDesc}>먼저 목적지를 검색해 주세요.</Text>
        <Pressable
          onPress={() => navigation.navigate('PlaceSearch')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
        >
          <Text style={styles.ctaText}>목적지 검색하기</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const center = { lat: destination.lat, lng: destination.lng };

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={center}
        level={3}
        markers={[{ lat: destination.lat, lng: destination.lng, type: 'end' }]}
        style={styles.map}
      />

      {/* 중앙 조준 오버레이 — 지도 제스처를 막지 않도록 pointerEvents none. */}
      <View pointerEvents="none" style={styles.crosshairWrap}>
        <Text style={styles.crosshair}>✛</Text>
      </View>

      {/* 상단 오버레이 헤더 */}
      <SafeAreaView pointerEvents="box-none" style={styles.headerSafe} edges={['top']}>
        <View pointerEvents="box-none" style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="뒤로 가기" style={styles.headerButton}>
            <Text style={styles.headerButtonText}>‹</Text>
          </Pressable>
          <View style={styles.headerPill}>
            <Text style={styles.headerPillText}>목적지 확인</Text>
          </View>
        </View>
      </SafeAreaView>

      {/* 바텀시트 */}
      <View pointerEvents="box-none" style={styles.sheetSafe}>
        <View style={[styles.sheet, { paddingBottom: spacing(8) + insets.bottom }]}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>이 목적지가 맞나요?</Text>
          <View style={styles.destCard}>
            <View style={styles.destIcon}>
              <Text style={styles.destIconText}>📍</Text>
            </View>
            <View style={styles.destBody}>
              <Text style={styles.destName}>{destination.name}</Text>
              <Text style={styles.destAddress}>{destination.address}</Text>
            </View>
          </View>
          <Pressable
            onPress={() => navigation.navigate('RouteComparison', { destination })}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
          >
            <Text style={styles.ctaText}>안심 경로 보기</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.bgElevated },
  map: { ...StyleSheet.absoluteFillObject },
  crosshairWrap: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  crosshair: { fontSize: 32, color: colors.primary, opacity: 0.5, marginBottom: 48 },
  headerSafe: { position: 'absolute', top: 0, left: 0, right: 0 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing(4), paddingTop: spacing(4) },
  headerButton: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: 'rgba(51,65,85,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerButtonText: { color: '#e2e8f0', fontSize: 30, lineHeight: 30, fontWeight: '600' },
  headerPill: {
    marginLeft: spacing(3),
    paddingHorizontal: spacing(4),
    paddingVertical: 10,
    backgroundColor: 'rgba(51,65,85,0.9)',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.panelSoft,
  },
  headerPillText: { color: colors.text, fontWeight: '700', fontSize: 14 },
  // 일반 흐름의 마지막 자식으로 두고 root 의 justifyContent:'flex-end' 로 바닥에 붙인다.
  // (position:'absolute'+bottom:0 은 부모의 '측정된' 높이에 의존해, root 가 화면보다
  //  짧게 잡히는 환경에서 그만큼 떠버렸다.)
  sheetSafe: { width: '100%' },
  sheet: {
    backgroundColor: colors.bgElevated,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: spacing(6),
    paddingBottom: spacing(8),
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  handle: { alignSelf: 'center', width: 48, height: 6, backgroundColor: colors.panelSoft, borderRadius: radius.full, marginBottom: spacing(6) },
  sheetTitle: { color: colors.text, fontSize: 24, fontWeight: '800', marginBottom: spacing(4) },
  destCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(4),
    backgroundColor: colors.panel,
    padding: spacing(4),
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    marginBottom: spacing(8),
  },
  destIcon: {
    width: 48,
    height: 48,
    backgroundColor: colors.bgElevated,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.panelSoft,
  },
  destIconText: { fontSize: 22 },
  destBody: { flex: 1 },
  destName: { color: colors.text, fontWeight: '700', fontSize: 18 },
  destAddress: { color: colors.textDim, fontSize: 14, marginTop: 2 },
  cta: {
    width: '100%',
    height: 56,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { color: colors.primaryInk, fontSize: 17, fontWeight: '800' },
  pressed: { opacity: 0.85 },
  missingRoot: { flex: 1, backgroundColor: colors.bgElevated, alignItems: 'center', justifyContent: 'center', padding: spacing(8), gap: spacing(3) },
  missingEmoji: { fontSize: 48 },
  missingTitle: { color: colors.text, fontSize: 20, fontWeight: '800' },
  missingDesc: { color: colors.textDim, fontSize: 15, textAlign: 'center', marginBottom: spacing(4) },
});
