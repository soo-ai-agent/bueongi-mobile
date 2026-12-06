import type { ReactElement } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../common/components/Button";
import { Icon } from "../../common/components/Icon";
import { ButtonVariant } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import { useGuardianForm, type GuardianForm } from "../../emergency/hooks/useGuardianForm";
import { useGuardianRegistration, type GuardianRegistration } from "../../emergency/hooks/useGuardianRegistration";
import { OnboardingGuardianForm } from "../components/OnboardingGuardianForm";
import { StepDots } from "../components/StepDots";
import { OnboardingLabel } from "../enums/onboardingLabel";
import { useOnboardingCompletion, type OnboardingCompletion } from "../hooks/useOnboardingCompletion";
import { useOnboardingSteps, type OnboardingSteps } from "../hooks/useOnboardingSteps";
import { BACK_ICON_SIZE, GUARDIAN_ICON_SIZE, HERO_ICON_SIZE, styles } from "./OnboardingScreen.styles";

const BACK_ICON: ReactElement = <Icon name={IconName.BACK} size={BACK_ICON_SIZE} color={colors.text} />;

export function OnboardingScreen({ onComplete }: { onComplete: () => void }): ReactElement {
  const { step, slide, totalSteps, isIntroStep, canGoBack, goNextIntro, goBack }: OnboardingSteps =
    useOnboardingSteps();
  const { guardianName, guardianPhone, changeGuardianName, changeGuardianPhone }: GuardianForm = useGuardianForm();
  const { completeOnboarding }: OnboardingCompletion = useOnboardingCompletion(onComplete);
  const { isRegistering, registerGuardian }: GuardianRegistration =
    useGuardianRegistration(guardianName, guardianPhone, completeOnboarding);

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        {canGoBack ? (
          <Pressable
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel={OnboardingLabel.BACK}
            style={styles.backButton}
          >
            {BACK_ICON}
          </Pressable>
        ) : (
          <View style={styles.backSpacer} />
        )}
        {isIntroStep ? (
          <Pressable
            onPress={completeOnboarding}
            accessibilityRole="button"
            accessibilityLabel={OnboardingLabel.SKIP}
            style={styles.skipButton}
          >
            <Text style={styles.skipText}>{OnboardingLabel.SKIP}</Text>
          </Pressable>
        ) : null}
      </View>

      {/**
       * 공식문서: iOS 는 behavior 를 padding 으로 주어 키보드를 피한다
       * https://reactnative.dev/docs/keyboardavoidingview
       */}
      <KeyboardAvoidingView style={styles.body} behavior="padding" enabled={Platform.OS === "ios"}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {isIntroStep ? (
            <View style={styles.hero}>
              <View style={styles.heroHalo}>
                <View style={styles.heroCircle}>
                  <Icon name={slide.icon} size={HERO_ICON_SIZE} color={colors.primary} />
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.guardianCircle}>
              <Icon name={slide.icon} size={GUARDIAN_ICON_SIZE} color={colors.primary} />
            </View>
          )}

          <View style={styles.textBlock}>
            <StepDots step={step} totalSteps={totalSteps} />
            <Text style={styles.title}>{slide.title}</Text>
            <Text style={styles.description}>{slide.description}</Text>
          </View>

          {isIntroStep ? null : (
            <OnboardingGuardianForm
              guardianName={guardianName}
              guardianPhone={guardianPhone}
              onChangeName={changeGuardianName}
              onChangePhone={changeGuardianPhone}
            />
          )}
        </ScrollView>

        {isIntroStep ? (
          <Button label={OnboardingLabel.NEXT} onPress={goNextIntro} />
        ) : (
          <View style={styles.footer}>
            <Button label={OnboardingLabel.REGISTER_AND_START} onPress={registerGuardian} disabled={isRegistering} />
            <Button
              label={OnboardingLabel.SKIP_AND_START}
              variant={ButtonVariant.TEXT}
              onPress={completeOnboarding}
              disabled={isRegistering}
            />
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
