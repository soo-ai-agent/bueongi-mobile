import { colors } from "../../lib/common/theme";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from "./OnboardingScreen.styles";
import { PermissionStatus } from "../../enums/onboarding/onboarding";
import { useOnboarding } from "../../hooks/onboarding/useOnboarding";
import {
  TOTAL_STEPS,
  PERMISSION_STEP,
  GUARDIAN_STEP,
} from "./onboarding/onboarding/onboardingSlides";

export function OnboardingScreen({ onComplete }: { onComplete: () => void }) {
  const {
    step,
    header,
    isInfoStep,
    permStatus,
    guardianName,
    guardianPhone,
    changeGuardianName,
    changeGuardianPhone,
    goNextInfo,
    goBack,
    goToGuardianStep,
    requestPermission,
    registerGuardian,
  } = useOnboarding(onComplete);

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      {step > 0 && (
        <Pressable
          onPress={goBack}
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
              onChangeText={changeGuardianName}
              maxLength={20}
              style={styles.input}
            />
            <TextInput
              placeholder="전화번호 (예: 010-1234-5678)"
              placeholderTextColor={colors.textMuted}
              value={guardianPhone}
              onChangeText={changeGuardianPhone}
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
          <PrimaryButton label="다음  ›" onPress={goNextInfo} />
        )}

        {step === PERMISSION_STEP && (
          <View style={styles.footerActions}>
            {permStatus === PermissionStatus.GRANTED ||
            permStatus === PermissionStatus.DENIED ? (
              <PrimaryButton
                label="다음  ›"
                onPress={() => goToGuardianStep()}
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
                  onPress={() => goToGuardianStep()}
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
              onPress={registerGuardian}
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
