import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { colors, radius, spacing } from '../theme';
import { validateContactInput } from '../contactValidation';
import { addContact, MAX_CONTACTS } from '../storage';

/**
 * 온보딩(네이티브 첫 실행 화면) — 웹 `src/pages/Onboarding.tsx`의 RN 이식.
 * 정보 슬라이드 4장 → 위치 권한(expo-location) → 보호자 1명 등록(async-storage) 순서를 재현한다.
 * 완료/건너뛰기 시 onComplete로 상위(App)가 온보딩 완료를 기록하고 네이티브 Home으로 진입한다.
 *
 * 웹의 lucide 아이콘·motion 스와이프는 네이티브 관례(이모지 히어로 + StyleSheet)로 치환했다 —
 * 문구·색·단계 구성은 웹과 동일하게 유지한다(임의 재디자인 금지).
 */

interface InfoPoint {
  emoji: string;
  color: string;
  title: string;
  text: string;
}

interface InfoSlide {
  emoji: string;
  title: string;
  desc: string;
  points?: InfoPoint[];
}

const infoSlides: InfoSlide[] = [
  {
    emoji: '🦉',
    title: '늦은 밤 귀갓길,\n부엉이가 함께해요',
    desc: '가장 빠른 길보다,\n밝고 안전한 길로 안내해요.',
  },
  {
    emoji: '🛡️',
    title: '안전한 길,\n이렇게 찾아요',
    desc: '믿을 수 있는 공공데이터로\n꼼꼼하게 따져 봐요.',
    points: [
      {
        emoji: '📹',
        color: colors.blue,
        title: '길 주변을 살펴요',
        text: 'CCTV, 가로등 같은 안전시설이 얼마나 있는지 세어 봐요.',
      },
      {
        emoji: '🚦',
        color: colors.amber,
        title: '여러 길을 비교해요',
        text: '같은 기준으로 점수를 매겨 더 안심되는 길을 골라요.',
      },
      {
        emoji: '✅',
        color: colors.primary,
        title: '이유까지 알려드려요',
        text: '경로 카드에서 바로 확인할 수 있어요.',
      },
    ],
  },
  {
    emoji: '📍',
    title: '보호자에게\n내 위치를 공유해요',
    desc: '어디쯤 가는지, 언제 도착하는지\n소중한 사람이 볼 수 있어요.',
  },
  {
    emoji: '🔔',
    title: '위급할 땐\n버튼 하나로',
    desc: '112 신고도, 보호자 연락도\n망설임 없이 할 수 있어요.',
  },
];

// 인터랙티브 단계 번호는 슬라이드 수에서 파생 → 슬라이드를 더해도 어긋나지 않는다.
const PERMISSION_STEP: number = infoSlides.length;
const GUARDIAN_STEP: number = infoSlides.length + 1;
const TOTAL_STEPS: number = infoSlides.length + 2;

type PermStatus = 'idle' | 'requesting' | 'granted' | 'denied';

const permissionSlide: InfoSlide = {
  emoji: '🎯',
  title: '위치 권한을 켜 주세요',
  desc: '지금 있는 곳부터 길 안내를 시작하고,\n가까운 파출소도 찾아드려요.',
};

const guardianSlide: InfoSlide = {
  emoji: '🙋',
  title: '보호자 한 명을 등록해 주세요',
  desc: '도착이 늦어질 때 번호를 찾을 필요 없이\n한 번에 알릴 수 있어요.',
};

function headerFor(step: number): InfoSlide {
  if (step <= infoSlides.length - 1) {
    return infoSlides[step];
  }
  if (step === PERMISSION_STEP) {
    return permissionSlide;
  }
  return guardianSlide;
}

export function OnboardingScreen({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const [permStatus, setPermStatus] = useState<PermStatus>('idle');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');

  const header: InfoSlide = headerFor(step);
  const isInfoStep = step <= infoSlides.length - 1;

  // 정보 슬라이드 다음: 마지막 정보 슬라이드에서 위치 권한 단계로 넘어간다.
  const handleInfoNext = () => {
    if (step < infoSlides.length - 1) {
      setStep(step + 1);
      return;
    }
    setStep(PERMISSION_STEP);
  };

  // 이전 단계로 — 놓친 설명을 다시 볼 수 있게 모든 단계(첫 슬라이드 제외)에서 되돌아간다.
  const handleBack = () => {
    if (step === 0) {
      return;
    }
    if (step === GUARDIAN_STEP) {
      setStep(PERMISSION_STEP);
      return;
    }
    if (step === PERMISSION_STEP) {
      setStep(infoSlides.length - 1);
      return;
    }
    setStep(step - 1);
  };

  // 위치 권한 요청 — 허용/거부 어느 쪽이든 온보딩을 막지 않고 결과만 반영한다.
  const requestPermission = async () => {
    setPermStatus('requesting');
    try {
      const result: Location.LocationPermissionResponse = await Location.requestForegroundPermissionsAsync();
      setPermStatus(result.status === 'granted' ? 'granted' : 'denied');
    } catch {
      setPermStatus('denied');
    }
  };

  const handleRegisterGuardian = async () => {
    const valid = validateContactInput(guardianName, guardianPhone);
    if (!valid.ok) {
      Alert.alert('알림', valid.error);
      return;
    }
    const result = await addContact(valid.name, valid.phone);
    if (!result.added) {
      Alert.alert('알림', `보호자는 최대 ${MAX_CONTACTS}명까지 등록할 수 있어요.`);
      return;
    }
    if (!result.persisted) {
      // in-memory 등록은 됐지만 저장 실패 → 거짓 확신 금지, 비영속 사실을 정직 고지(그래도 온보딩은 완료).
      Alert.alert('알림', '보호자를 등록했지만 저장 공간 문제로 저장되지 않았어요. 앱을 다시 켜면 사라질 수 있어요.');
    }
    onComplete();
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      {step > 0 && (
        <Pressable
          onPress={handleBack}
          accessibilityRole="button"
          accessibilityLabel="이전 단계"
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>
      )}
      <Pressable
        onPress={onComplete}
        accessibilityRole="button"
        accessibilityLabel="건너뛰기"
        style={styles.skipButton}
      >
        <Text style={styles.skipText}>건너뛰기</Text>
      </Pressable>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.heroCircle, header.points && styles.heroCircleCompact]}>
          <Text style={styles.heroEmoji}>{header.emoji}</Text>
        </View>
        <Text style={styles.title}>{header.title}</Text>
        <Text style={styles.desc}>{header.desc}</Text>

        {header.points && (
          <View style={styles.pointsWrap}>
            {header.points.map((point) => (
              <View key={point.title} style={styles.pointCard}>
                <View style={styles.pointIconWrap}>
                  <Text style={[styles.pointEmoji, { color: point.color }]}>{point.emoji}</Text>
                </View>
                <View style={styles.pointTextWrap}>
                  <Text style={styles.pointTitle}>{point.title}</Text>
                  <Text style={styles.pointText}>{point.text}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {step === PERMISSION_STEP && permStatus === 'granted' && (
          <View style={styles.permGranted}>
            <Text style={styles.permGrantedText}>✓ 위치 권한이 켜졌어요</Text>
          </View>
        )}
        {step === PERMISSION_STEP && permStatus === 'denied' && (
          <View style={styles.permDenied}>
            <Text style={styles.permDeniedText}>
              권한이 꺼져 있어요. 나중에 기기 설정에서 위치를 켤 수 있어요.
            </Text>
          </View>
        )}

        {step === GUARDIAN_STEP && (
          <View style={styles.form}>
            <TextInput
              placeholder="이름 (예: 엄마)"
              placeholderTextColor={colors.textMuted}
              value={guardianName}
              onChangeText={setGuardianName}
              maxLength={20}
              style={styles.input}
            />
            <TextInput
              placeholder="전화번호 (예: 010-1234-5678)"
              placeholderTextColor={colors.textMuted}
              value={guardianPhone}
              onChangeText={setGuardianPhone}
              keyboardType="phone-pad"
              style={styles.input}
            />
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {Array.from({ length: TOTAL_STEPS }).map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === step && styles.dotActive,
                index < step && styles.dotPast,
              ]}
            />
          ))}
        </View>

        {isInfoStep && (
          <PrimaryButton label="다음  ›" onPress={handleInfoNext} />
        )}

        {step === PERMISSION_STEP && (
          <View style={styles.footerActions}>
            {permStatus === 'granted' || permStatus === 'denied' ? (
              <PrimaryButton label="다음  ›" onPress={() => setStep(GUARDIAN_STEP)} />
            ) : (
              <PrimaryButton
                label={permStatus === 'requesting' ? '권한 확인 중…' : '위치 권한 허용'}
                onPress={requestPermission}
                disabled={permStatus === 'requesting'}
              />
            )}
            {permStatus !== 'granted' && permStatus !== 'denied' && (
              <Pressable onPress={() => setStep(GUARDIAN_STEP)} accessibilityRole="button">
                <Text style={styles.textLink}>나중에 할게요</Text>
              </Pressable>
            )}
          </View>
        )}

        {step === GUARDIAN_STEP && (
          <View style={styles.footerActions}>
            <PrimaryButton label="등록하고 시작하기" onPress={handleRegisterGuardian} />
            <Pressable onPress={onComplete} accessibilityRole="button">
              <Text style={styles.textLink}>건너뛰고 시작하기</Text>
            </Pressable>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed, disabled && styles.ctaDisabled]}
    >
      <Text style={styles.ctaText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgElevated, paddingHorizontal: spacing(6) },
  backButton: { position: 'absolute', top: spacing(8), left: spacing(3), zIndex: 10, padding: spacing(2) },
  backText: { color: colors.textDim, fontSize: 34, lineHeight: 34, fontWeight: '600' },
  skipButton: { position: 'absolute', top: spacing(9), right: spacing(4), zIndex: 10, padding: spacing(1) },
  skipText: { color: colors.textDim, fontSize: 14, fontWeight: '500' },
  scrollContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingTop: spacing(20), paddingBottom: spacing(6) },
  heroCircle: {
    padding: spacing(6),
    borderRadius: radius.full,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    marginBottom: spacing(8),
  },
  heroCircleCompact: { padding: spacing(4), marginBottom: spacing(5) },
  heroEmoji: { fontSize: 56, textAlign: 'center' },
  title: { color: colors.text, fontSize: 24, fontWeight: '800', textAlign: 'center', lineHeight: 30, marginBottom: spacing(4) },
  desc: { color: '#cbd5e1', fontSize: 17, textAlign: 'center', lineHeight: 26 },
  pointsWrap: { marginTop: spacing(5), width: '100%', maxWidth: 340, gap: spacing(3) },
  pointCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing(3),
    borderRadius: radius.md,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
  },
  pointIconWrap: {
    marginTop: 2,
    padding: spacing(2),
    borderRadius: radius.full,
    backgroundColor: colors.bgElevated,
  },
  pointEmoji: { fontSize: 18 },
  pointTextWrap: { flex: 1 },
  pointTitle: { color: colors.text, fontWeight: '700', fontSize: 14, marginBottom: 4 },
  pointText: { color: '#cbd5e1', fontSize: 14, lineHeight: 20 },
  permGranted: {
    marginTop: spacing(6),
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.full,
    backgroundColor: 'rgba(16,185,129,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.3)',
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(2),
  },
  permGrantedText: { color: '#6ee7b7', fontWeight: '700', fontSize: 15 },
  permDenied: {
    marginTop: spacing(6),
    borderRadius: radius.md,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
    maxWidth: 320,
  },
  permDeniedText: { color: '#cbd5e1', fontSize: 14, lineHeight: 20, textAlign: 'center' },
  form: { marginTop: spacing(7), width: '100%', maxWidth: 340, gap: spacing(3) },
  input: {
    width: '100%',
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.panelSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
    color: colors.text,
    fontSize: 16,
  },
  footer: { alignItems: 'center', gap: spacing(6), paddingTop: spacing(4), paddingBottom: spacing(4) },
  footerActions: { width: '100%', alignItems: 'center', gap: spacing(3) },
  dots: { flexDirection: 'row', gap: spacing(2) },
  dot: { height: 8, width: 8, borderRadius: radius.full, backgroundColor: colors.textMuted },
  dotActive: { width: 24, backgroundColor: colors.blue },
  dotPast: { backgroundColor: 'rgba(96,165,250,0.4)' },
  cta: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 18,
    alignItems: 'center',
  },
  ctaPressed: { opacity: 0.85 },
  ctaDisabled: { opacity: 0.6 },
  ctaText: { color: colors.primaryInk, fontSize: 18, fontWeight: '800' },
  textLink: { color: colors.textDim, fontSize: 14, fontWeight: '500', paddingVertical: spacing(1) },
});
