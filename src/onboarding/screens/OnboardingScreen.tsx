import type { ReactElement } from "react";
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGuardianForm, type GuardianForm } from "../../emergency/hooks/useGuardianForm";
import { useGuardianRegistration, type GuardianRegistration } from "../../emergency/hooks/useGuardianRegistration";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { IntroPoints } from "../components/IntroPoints";
import { OnboardingGuardianForm } from "../components/OnboardingGuardianForm";
import { PrimaryButton } from "../components/PrimaryButton";
import { StepDots } from "../components/StepDots";
import { OnboardingLabel } from "../enums/onboardingLabel";
import { useOnboardingCompletion, type OnboardingCompletion } from "../hooks/useOnboardingCompletion";
import { useOnboardingSteps, type OnboardingSteps } from "../hooks/useOnboardingSteps";
import { styles } from "./OnboardingScreen.styles";

export function OnboardingScreen({ onComplete }: { onComplete: () => void }): ReactElement {
  const {
    step, slide, totalSteps, isIntroStep, canGoBack, hasPoints, goNextIntro, goBack
  }: OnboardingSteps = useOnboardingSteps();
  const { guardianName, guardianPhone, changeGuardianName, changeGuardianPhone }: GuardianForm = useGuardianForm();
  const { completeOnboarding }: OnboardingCompletion = useOnboardingCompletion(onComplete);
  const { isRegistering, registerGuardian }: GuardianRegistration =
    useGuardianRegistration(guardianName, guardianPhone, completeOnboarding);

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      {canGoBack && (
        <Pressable
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel={OnboardingLabel.BACK}
          style={styles.backButton}
        >
          <Text style={styles.backText}>{OnboardingLabel.BACK_ICON}</Text>
        </Pressable>
      )}
      {isIntroStep && (
        <Pressable
          onPress={completeOnboarding}
          accessibilityRole="button"
          accessibilityLabel={OnboardingLabel.SKIP}
          style={styles.skipButton}
        >
          <Text style={styles.skipText}>{OnboardingLabel.SKIP}</Text>
        </Pressable>
      )}

      {/**
       * 공식문서: iOS 는 behavior 를 padding 으로 주어 키보드를 피한다
       * https://reactnative.dev/docs/keyboardavoidingview
       */}
      <KeyboardAvoidingView style={styles.body} behavior="padding" enabled={Platform.OS === "ios"}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={[styles.heroCircle, hasPoints && styles.heroCircleCompact]}>
            {slide.shouldShowOwlImage ? (
              <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.heroOwl} />
            ) : (
              <Text style={styles.heroEmoji}>{slide.emoji}</Text>
            )}
          </View>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.description}>{slide.description}</Text>

          {hasPoints && <IntroPoints points={slide.points} />}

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
          <StepDots step={step} totalSteps={totalSteps} />

          {isIntroStep && <PrimaryButton label={OnboardingLabel.NEXT} onPress={goNextIntro} />}

          {!isIntroStep && (
            <View style={styles.footerActions}>
              <PrimaryButton
                label={OnboardingLabel.REGISTER_AND_START}
                onPress={registerGuardian}
                isDisabled={isRegistering}
              />
              <Pressable onPress={completeOnboarding} disabled={isRegistering} accessibilityRole="button">
                <Text style={styles.textLink}>{OnboardingLabel.SKIP_AND_START}</Text>
              </Pressable>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
