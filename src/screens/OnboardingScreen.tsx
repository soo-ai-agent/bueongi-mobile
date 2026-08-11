import { useState } from "react";
import { colors } from "../theme";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Location from "expo-location";
import { styles } from "./OnboardingScreen.styles";

import { validateContactInput } from "../contactValidation";
import { addContact, MAX_CONTACTS } from "../storage";
import { notify } from "../notify";
import { ContactResultMessages, guardianLimitMessage } from "../enums/messages";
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
    emoji: "🦉",
    title: "늦은 밤 귀갓길,\n부엉이가 함께해요",
    desc: "가장 빠른 길보다,\n밝고 안전한 길로 안내해요.",
  },
  {
    emoji: "🛡️",
    title: "안전한 길,\n이렇게 찾아요",
    desc: "믿을 수 있는 공공데이터로\n꼼꼼하게 따져 봐요.",
    points: [
      {
        emoji: "📹",
        color: colors.blue,
        title: "길 주변을 살펴요",
        text: "CCTV, 가로등 같은 안전시설이 얼마나 있는지 세어 봐요.",
      },
      {
        emoji: "🚦",
        color: colors.amber,
        title: "여러 길을 비교해요",
        text: "같은 기준으로 점수를 매겨 더 안심되는 길을 골라요.",
      },
      {
        emoji: "✅",
        color: colors.primary,
        title: "이유까지 알려드려요",
        text: "경로 카드에서 바로 확인할 수 있어요.",
      },
    ],
  },
  {
    emoji: "📍",
    title: "보호자에게\n내 위치를 공유해요",
    desc: "어디쯤 가는지, 언제 도착하는지\n소중한 사람이 볼 수 있어요.",
  },
  {
    emoji: "🔔",
    title: "위급할 땐\n버튼 하나로",
    desc: "112 신고도, 보호자 연락도\n망설임 없이 할 수 있어요.",
  },
];
const PERMISSION_STEP: number = infoSlides.length;
const GUARDIAN_STEP: number = infoSlides.length + 1;
const TOTAL_STEPS: number = infoSlides.length + 2;

enum PermissionStatus {
  IDLE = "idle",
  REQUESTING = "requesting",
  GRANTED = "granted",
  DENIED = "denied",
}

const permissionSlide: InfoSlide = {
  emoji: "🎯",
  title: "위치 권한을 켜 주세요",
  desc: "지금 있는 곳부터 길 안내를 시작하고,\n가까운 파출소도 찾아드려요.",
};

const guardianSlide: InfoSlide = {
  emoji: "🙋",
  title: "보호자 한 명을 등록해 주세요",
  desc: "도착이 늦어질 때 번호를 찾을 필요 없이\n한 번에 알릴 수 있어요.",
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
  const [permStatus, setPermStatus] = useState<PermissionStatus>(
    PermissionStatus.IDLE,
  );
  const [guardianName, setGuardianName] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");

  const header: InfoSlide = headerFor(step);
  const isInfoStep = step <= infoSlides.length - 1;
  const handleInfoNext = () => {
    if (step < infoSlides.length - 1) {
      setStep(step + 1);
      return;
    }
    setStep(PERMISSION_STEP);
  };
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
  const requestPermission = async () => {
    setPermStatus(PermissionStatus.REQUESTING);
    try {
      const result: Location.LocationPermissionResponse =
        await Location.requestForegroundPermissionsAsync();
      setPermStatus(
        result.status === Location.PermissionStatus.GRANTED
          ? PermissionStatus.GRANTED
          : PermissionStatus.DENIED,
      );
    } catch {
      setPermStatus(PermissionStatus.DENIED);
    }
  };

  const handleRegisterGuardian = async () => {
    const valid = validateContactInput(guardianName, guardianPhone);
    if (!valid.ok) {
      notify.info(valid.error);
      return;
    }
    const result = await addContact(valid.name, valid.phone);
    if (!result.added) {
      notify.info(guardianLimitMessage(MAX_CONTACTS));
      return;
    }
    if (!result.persisted) {
      notify.info(ContactResultMessages.GUARDIAN_ADD_NOT_PERSISTED);
    }
    onComplete();
  };

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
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

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[styles.heroCircle, header.points && styles.heroCircleCompact]}
        >
          <Text style={styles.heroEmoji}>{header.emoji}</Text>
        </View>
        <Text style={styles.title}>{header.title}</Text>
        <Text style={styles.desc}>{header.desc}</Text>

        {header.points && (
          <View style={styles.pointsWrap}>
            {header.points.map((point) => (
              <View key={point.title} style={styles.pointCard}>
                <View style={styles.pointIconWrap}>
                  <Text style={[styles.pointEmoji, { color: point.color }]}>
                    {point.emoji}
                  </Text>
                </View>
                <View style={styles.pointTextWrap}>
                  <Text style={styles.pointTitle}>{point.title}</Text>
                  <Text style={styles.pointText}>{point.text}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {step === PERMISSION_STEP &&
          permStatus === PermissionStatus.GRANTED && (
            <View style={styles.permGranted}>
              <Text style={styles.permGrantedText}>✓ 위치 권한이 켜졌어요</Text>
            </View>
          )}
        {step === PERMISSION_STEP && permStatus === PermissionStatus.DENIED && (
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
            {permStatus === PermissionStatus.GRANTED ||
            permStatus === PermissionStatus.DENIED ? (
              <PrimaryButton
                label="다음  ›"
                onPress={() => setStep(GUARDIAN_STEP)}
              />
            ) : (
              <PrimaryButton
                label={
                  permStatus === PermissionStatus.REQUESTING
                    ? "권한 확인 중…"
                    : "위치 권한 허용"
                }
                onPress={requestPermission}
                disabled={permStatus === PermissionStatus.REQUESTING}
              />
            )}
            {permStatus !== PermissionStatus.GRANTED &&
              permStatus !== PermissionStatus.DENIED && (
                <Pressable
                  onPress={() => setStep(GUARDIAN_STEP)}
                  accessibilityRole="button"
                >
                  <Text style={styles.textLink}>나중에 할게요</Text>
                </Pressable>
              )}
          </View>
        )}

        {step === GUARDIAN_STEP && (
          <View style={styles.footerActions}>
            <PrimaryButton
              label="등록하고 시작하기"
              onPress={handleRegisterGuardian}
            />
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
      style={({ pressed }) => [
        styles.cta,
        pressed && styles.ctaPressed,
        disabled && styles.ctaDisabled,
      ]}
    >
      <Text style={styles.ctaText}>{label}</Text>
    </Pressable>
  );
}
