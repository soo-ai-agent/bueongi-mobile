import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { NativeAdCard } from '../components/NativeAdCard';

/**
 * 네이티브로 이관된 첫 화면(시작 화면) — 진짜 RN 프리미티브(View/Text/Pressable) + StyleSheet.
 * 웹 HTML/Tailwind가 아니라 네이티브 위젯으로 렌더된다. 이 패턴으로 화면을 하나씩 WebView 밖으로
 * 옮긴다(웹→RN 매핑·순서는 MIGRATION.md). 색은 웹앱과 동일 토큰(slate/emerald)을 hex로 사용.
 *
 * 화면 하단에는 **네이티브 고급형 광고**([NativeAdCard])를 배치한다 — 웹 홈의 자리표시자와 짝이 되는
 * 실제 AdMob 렌더 경로. 광고 미로드 시 카드가 접혀 레이아웃에 영향을 주지 않는다.
 */
const extra = (Constants.expoConfig?.extra ?? {}) as { admobNativeId?: string };
const ADMOB_NATIVE_ID = extra.admobNativeId ?? '';

export function HomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.center}>
        <Text style={styles.owl}>🦉</Text>
        <Text style={styles.brand}>부엉이 안심귀가</Text>
        <Text style={styles.tagline}>밤길을 안전하게 — 안심 경로 안내와 보호자 실시간 위치 공유</Text>
      </View>
      <Pressable
        onPress={onStart}
        accessibilityRole="button"
        style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
      >
        <Text style={styles.ctaText}>안심 귀가 시작하기</Text>
      </Pressable>
      <View style={styles.ad}>
        <NativeAdCard admobNativeId={ADMOB_NATIVE_ID} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0f172a', paddingHorizontal: 24, paddingBottom: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  owl: { fontSize: 96 },
  brand: { color: '#f8fafc', fontSize: 28, fontWeight: '800' },
  tagline: { color: '#94a3b8', fontSize: 15, textAlign: 'center', lineHeight: 22, paddingHorizontal: 12 },
  cta: { backgroundColor: '#10b981', borderRadius: 24, paddingVertical: 18, alignItems: 'center' },
  ctaPressed: { opacity: 0.85 },
  ctaText: { color: '#052e2b', fontSize: 18, fontWeight: '800' },
  ad: { marginTop: 16 },
});
