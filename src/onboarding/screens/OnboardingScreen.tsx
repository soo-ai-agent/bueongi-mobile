import Ionicons from "@expo/vector-icons/Ionicons";
import type { ReactElement } from "react";
import { colors } from "../../common/lib/theme";
import { Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { styles } from "./OnboardingScreen.styles";
import { PrimaryButton } from "../components/PrimaryButton";
import { PermissionStatus } from "../enums/onboarding";
import { useOnboarding } from "../hooks/useOnboarding";
import { TOTAL_STEPS, PERMISSION_STEP, GUARDIAN_STEP } from "../lib/onboardingSlides";

export function OnboardingScreen({ onComplete }: { onComplete: () => void }) {
  const {
    step, header, isIntroStep, permissionStatus, isPermissionAnswered, guardianName,
    guardianPhone, changeGuardianName, changeGuardianPhone, goNextIntro, goBack, goToGuardianStep,
    requestPermission, registerGuardian, completeOnboarding
  } = useOnboarding(onComplete);

  const pointCards: ReactElement[] = [];
  for (const point of header.points) {
    pointCards.push(
      <View key={point.title} style={styles.pointCard}>
        <View style={styles.pointIconWrap}>
          <Ionicons name={point.icon} size={22} color={point.color} accessible={false} />
        </View>
        <View style={styles.pointTextWrap}>
          <Text style={styles.pointTitle}>{point.title}</Text>
          <Text style={styles.pointText}>{point.text}</Text>
        </View>
      </View>,
    );
  }

  const dots: ReactElement[] = [];
  for (let index: number = 0; index < TOTAL_STEPS; index += 1) {
    const isActive: boolean = index === step;
    const isPast: boolean = index < step;
    dots.push(
      <View
        key={index}
        style={[styles.dot, isActive && styles.dotActive, isPast && styles.dotPast]}
      />,
    );
  }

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
        onPress={completeOnboarding}
        accessibilityRole="button"
        accessibilityLabel="건너뛰기"
        style={styles.skipButton}
      >
        <Text style={styles.skipText}>건너뛰기</Text>
      </Pressable>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.heroCircle, header.points.length > 0 && styles.heroCircleCompact]}>
          {header.icon === "owl" ? (
            <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.heroOwl} />
          ) : (
            <Ionicons name={header.icon} size={56} color={colors.primaryLight} accessible={false} />
          )}
        </View>
        <Text style={styles.title}>{header.title}</Text>
        <Text style={styles.description}>{header.description}</Text>

        {header.points.length > 0 && <View style={styles.pointsWrap}>{pointCards}</View>}

        {step === PERMISSION_STEP && permissionStatus === PermissionStatus.GRANTED && (
          <View style={styles.permGranted}>
            <Text style={styles.permGrantedText}>✓ 위치 권한이 켜졌어요</Text>
          </View>
        )}
        {step === PERMISSION_STEP && permissionStatus === PermissionStatus.DENIED && (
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
        <View style={styles.dots}>{dots}</View>

        {isIntroStep && <PrimaryButton label="다음  ›" onPress={goNextIntro} />}

        {step === PERMISSION_STEP && (
          <View style={styles.footerActions}>
            {isPermissionAnswered ? (
              <PrimaryButton label="다음  ›" onPress={goToGuardianStep} />
            ) : (
              <PrimaryButton
                label={
                  permissionStatus === PermissionStatus.REQUESTING ? "권한 확인 중…" : "위치 권한 허용"
                }
                onPress={requestPermission}
                disabled={permissionStatus === PermissionStatus.REQUESTING}
              />
            )}
            {!isPermissionAnswered && (
              <Pressable onPress={goToGuardianStep} accessibilityRole="button">
                <Text style={styles.textLink}>나중에 할게요</Text>
              </Pressable>
            )}
          </View>
        )}

        {step === GUARDIAN_STEP && (
          <View style={styles.footerActions}>
            <PrimaryButton label="등록하고 시작하기" onPress={registerGuardian} />
            <Pressable onPress={completeOnboarding} accessibilityRole="button">
              <Text style={styles.textLink}>건너뛰고 시작하기</Text>
            </Pressable>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
