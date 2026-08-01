import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radius, spacing } from '../theme';
import { loadContacts, type EmergencyContact } from '../storage';
import type { RootStackParamList } from '../navigationTypes';
import { showInterstitial } from '../ads/interstitial';

/**
 * 귀가 완료(네이티브) — 웹 `src/pages/ArrivalComplete.tsx`의 RN 이식.
 * 안전 도착 확인 + 보호자에게 귀가 알림(네이티브 공유 시트) + 홈 복귀.
 * 실시간 토큰이 없으므로 링크는 붙이지 않는다(웹과 동일한 정직성 계약).
 * 웹 Web Share API는 RN 코어 [Share]로 치환했다(추가 의존성 없이 OS 공유 시트).
 */

type Props = NativeStackScreenProps<RootStackParamList, 'Arrived'>;

/** 귀가 완료 공유 문구(웹 buildArrivalShareText와 동일, 실시간 링크 없음). */
function composeArrivalMessage(destinationName: string): string {
  const where: string = destinationName.trim() || '목적지';
  return `[부엉이 안심귀가] ${where}에 안전하게 도착했습니다.`;
}

export function ArrivalCompleteScreen({ navigation, route }: Props) {
  const destinationName: string = route.params?.destinationName ?? '';
  const [primaryContact, setPrimaryContact] = useState<EmergencyContact | null>(null);

  useEffect(() => {
    let active = true;
    loadContacts().then((contacts) => {
      if (active) {
        setPrimaryContact(contacts[0] ?? null);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const goHome = () => {
    // 홈 복귀 전 전면광고 노출(귀가 완료 후). 미준비/미가용이면 no-op(흐름 비차단).
    showInterstitial();
    // 네이티브 Home으로 스택을 초기화한다(길안내→도착→홈 전 구간 네이티브 — WebView 미경유).
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
  };

  const handleNotifyArrival = async () => {
    try {
      await Share.share({ message: composeArrivalMessage(destinationName) });
    } catch {
      Alert.alert('알림', '알림 전송에 실패했어요. 다시 시도해 주세요.');
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.owlBadge}>
            <Text style={styles.owl}>🦉</Text>
            <View style={styles.checkBadge}>
              <Text style={styles.checkMark}>✓</Text>
            </View>
          </View>
          <Text style={styles.title}>안전하게 도착했어요!</Text>
          <Text style={styles.subtitle}>
            {primaryContact
              ? `${primaryContact.name} 보호자에게\n귀가 완료를 알려 보세요.`
              : '귀가가 완료되었어요.\n오늘도 안전하게 도착했어요.'}
          </Text>

          {primaryContact ? (
            <PrimaryButton label="↗  보호자에게 귀가 알리기" onPress={handleNotifyArrival} />
          ) : (
            <PrimaryButton label="☎  보호자 등록하기" onPress={() => navigation.navigate('EmergencyContacts')} />
          )}
        </View>

        {/* 전면 광고 자리 — 네이티브 앱은 진입 시 실제 AdMob 전면광고가 뜨는 위치(현재 자리표시자). */}
        <View style={styles.adSection}>
          <View style={styles.adHeader}>
            <Text style={styles.adBadge}>광고</Text>
            <Text style={styles.adSponsored}>Sponsored</Text>
          </View>
          <View style={styles.adBody}>
            <View style={styles.adIcon}>
              <Text style={styles.adIconText}>📣</Text>
            </View>
            <Text style={styles.adTitle}>전면 광고 자리</Text>
            <Text style={styles.adDesc}>
              귀가 완료 후 전면광고가 표시될 자리입니다.{'\n'}아직 광고는 연결되지 않았어요(자리표시자).
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable onPress={goHome} accessibilityRole="button" style={({ pressed }) => [styles.homeButton, pressed && styles.pressed]}>
          <Text style={styles.homeButtonText}>⌂  홈으로 돌아가기</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.cta, pressed && styles.pressed]}>
      <Text style={styles.ctaText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated },
  scrollContent: { paddingHorizontal: spacing(6), paddingTop: spacing(14), paddingBottom: spacing(6) },
  hero: { alignItems: 'center' },
  owlBadge: {
    width: 96,
    height: 96,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing(5),
  },
  owl: { fontSize: 44 },
  checkBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 32,
    height: 32,
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.bgElevated,
  },
  checkMark: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
  title: { color: colors.text, fontSize: 24, fontWeight: '800', marginBottom: spacing(2) },
  subtitle: { color: '#cbd5e1', fontSize: 16, lineHeight: 24, textAlign: 'center' },
  cta: {
    width: '100%',
    height: 56,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing(6),
  },
  ctaText: { color: colors.primaryInk, fontSize: 17, fontWeight: '800' },
  pressed: { opacity: 0.85 },
  adSection: {
    marginTop: spacing(8),
    minHeight: 280,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    backgroundColor: colors.panel,
    padding: spacing(5),
  },
  adHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing(2), marginBottom: spacing(3) },
  adBadge: {
    backgroundColor: 'rgba(251,191,36,0.15)',
    color: colors.amber,
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  adSponsored: { color: colors.textMuted, fontSize: 12 },
  adBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing(3),
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderStyle: 'dashed',
    backgroundColor: 'rgba(15,23,42,0.6)',
    paddingHorizontal: spacing(6),
    paddingVertical: spacing(8),
  },
  adIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: 'rgba(59,130,246,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adIconText: { fontSize: 26 },
  adTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  adDesc: { color: colors.textDim, fontSize: 14, lineHeight: 21, textAlign: 'center' },
  footer: { paddingHorizontal: spacing(6), paddingBottom: spacing(8), paddingTop: spacing(2) },
  homeButton: {
    width: '100%',
    height: 56,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeButtonText: { color: colors.primaryInk, fontSize: 17, fontWeight: '800' },
});
