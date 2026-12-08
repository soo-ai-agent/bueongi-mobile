import type { ReactElement } from "react";
import { View } from "react-native";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { getStepProgressLabel } from "../services/onboardingStep";
import { styles } from "./StepDots.styles";

export function StepDots({ step, totalSteps }: { step: number; totalSteps: number }): ReactElement {
  const dots: ReactElement[] = [];
  for (let index: number = 0; index < totalSteps; index += 1) {
    const isCurrent: boolean = index === step;
    dots.push(<View key={index} style={[styles.dot, getStyleWhen(isCurrent, styles.dotActive)]} />);
  }

  return (
    <View style={styles.dots} accessible accessibilityLabel={getStepProgressLabel(step, totalSteps)}>
      {dots}
    </View>
  );
}
