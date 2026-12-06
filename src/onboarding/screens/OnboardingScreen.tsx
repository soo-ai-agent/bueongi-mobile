import type { ReactElement } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../common/components/Button";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import { StepDots } from "../components/StepDots";
import { OnboardingLabel } from "../enums/onboardingLabel";
import { useOnboardingCompletion, type OnboardingCompletion } from "../hooks/useOnboardingCompletion";
import { useOnboardingSteps, type OnboardingSteps } from "../hooks/useOnboardingSteps";
import { BACK_ICON_SIZE, HERO_ICON_SIZE, styles } from "./OnboardingScreen.styles";

const BACK_ICON: ReactElement = <Icon name={IconName.BACK} size={BACK_ICON_SIZE} color={colors.text} />;

export function OnboardingScreen({ onComplete }: { onComplete: () => void }): ReactElement {
  const { step, slide, totalSteps, isLastStep, canGoBack, goNext, goBack }: OnboardingSteps = useOnboardingSteps();
  const { completeOnboarding }: OnboardingCompletion = useOnboardingCompletion(onComplete);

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
        <Pressable
          onPress={completeOnboarding}
          accessibilityRole="button"
          accessibilityLabel={OnboardingLabel.SKIP}
          style={styles.skipButton}
        >
          <Text style={styles.skipText}>{OnboardingLabel.SKIP}</Text>
        </Pressable>
      </View>

      <View style={styles.body}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.hero}>
            <View style={styles.heroHalo}>
              <View style={styles.heroCircle}>
                <Icon name={slide.icon} size={HERO_ICON_SIZE} color={colors.primary} />
              </View>
            </View>
          </View>

          <View style={styles.textBlock}>
            <StepDots step={step} totalSteps={totalSteps} />
            <Text style={styles.title}>{slide.title}</Text>
            <Text style={styles.description}>{slide.description}</Text>
          </View>
        </ScrollView>

        {isLastStep ? (
          <Button label={OnboardingLabel.START} onPress={completeOnboarding} />
        ) : (
          <Button label={OnboardingLabel.NEXT} onPress={goNext} />
        )}
      </View>
    </SafeAreaView>
  );
}
