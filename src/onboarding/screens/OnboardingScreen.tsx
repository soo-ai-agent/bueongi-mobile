import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../common/components/Button";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { IntroPhone } from "../components/IntroPhone";
import { StepDots } from "../components/StepDots";
import { OnboardingLabel } from "../enums/onboardingLabel";
import { useOnboardingCompletion, type OnboardingCompletion } from "../hooks/useOnboardingCompletion";
import { useOnboardingSteps, type OnboardingSteps } from "../hooks/useOnboardingSteps";
import { styles } from "./OnboardingScreen.styles";

export function OnboardingScreen({ onComplete }: { onComplete: () => void }): ReactElement {
  const { step, slide, totalSteps, isLastStep, goNext }: OnboardingSteps = useOnboardingSteps();
  const { saveAndFinishOnboarding }: OnboardingCompletion = useOnboardingCompletion(onComplete);

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <Pressable
          onPress={saveAndFinishOnboarding}
          accessibilityRole="button"
          accessibilityLabel={OnboardingLabel.SKIP}
          style={styles.skipButton}
        >
          <Text style={styles.skipText}>{OnboardingLabel.SKIP}</Text>
        </Pressable>
      </View>

      <IntroPhone slide={slide} />

      <View style={styles.textBlock}>
        <StepDots step={step} totalSteps={totalSteps} />
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.description}>{slide.description}</Text>
      </View>

      {isLastStep ? (
        <Button {...BASIC_BUTTON} label={OnboardingLabel.START} onPress={saveAndFinishOnboarding} />
      ) : (
        <Button {...BASIC_BUTTON} label={OnboardingLabel.NEXT} onPress={goNext} />
      )}
    </SafeAreaView>
  );
}
