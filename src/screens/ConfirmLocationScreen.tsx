import { Pressable, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { KakaoMapView } from '../components/KakaoMapView';
import { spacing } from '../theme';
import type { RootStackParamList } from '../navigationTypes';
import { styles } from './ConfirmLocationScreen.styles';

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
  const insets: EdgeInsets = useSafeAreaInsets();
  // null = 목적지 없이 직접 진입한 경우 — 아래에서 검색 유도 안내를 띄운다.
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
