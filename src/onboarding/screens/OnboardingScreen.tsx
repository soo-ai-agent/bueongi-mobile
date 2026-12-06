import type { ReactElement } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { IntroPoints } from "../components/IntroPoints";
import { OnboardingGuardianForm } from "../components/OnboardingGuardianForm";
import { PrimaryButton } from "../components/PrimaryButton";
import { StepDots } from "../components/StepDots";
import { useOnboarding, type Onboarding } from "../hooks/useOnboarding";
import { styles } from "./OnboardingScreen.styles";

export function OnboardingScreen({ onComplete }: { onComplete: () => void }): ReactElement {
  const {
    step,
    slide,
    isIntroStep,
    shouldShowOwlImage,
    guardianName,
    guardianPhone,
    changeGuardianName,
    changeGuardianPhone,
    goNextIntro,
    goBack,
    registerGuardian,
    completeOnboarding,
  }: Onboarding = useOnboarding(onComplete);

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
        <View style={[styles.heroCircle, slide.points.length > 0 && styles.heroCircleCompact]}>
          {shouldShowOwlImage ? (
            <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.heroOwl} />
          ) : (
            <Text style={styles.heroEmoji}>{slide.emoji}</Text>
          )}
        </View>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.description}>{slide.description}</Text>

        {slide.points.length > 0 && <IntroPoints points={slide.points} />}

        {!isIntroStep && (
          <OnboardingGuardianForm
            guardianName={guardianName}
            guardianPhone={guardianPhone}
            onChangeName={changeGuardianName}
            onChangePhone={changeGuardianPhone}
          />
        )}
      </ScrollView>

      <View style={styles.footer}>
        <StepDots step={step} />

        {isIntroStep && <PrimaryButton label="다음  ›" onPress={goNextIntro} />}

        {!isIntroStep && (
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
