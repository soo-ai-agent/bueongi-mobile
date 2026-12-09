import type { ReactElement } from "react";
import { View } from "react-native";
import { getStepProgressLabel } from "../services/onboardingStep";
import { getDotStyle, styles } from "./StepDots.styles";

export function StepDots({ step, totalSteps }: { step: number; totalSteps: number }): ReactElement {
  const dots: ReactElement[] = [];
  for (let index: number = 0; index < totalSteps; index += 1) {
    const isCurrent: boolean = index === step;
    dots.push(<View key={index} style={getDotStyle(isCurrent)} />);
  }

  return (
    <View style={styles.dots} accessible accessibilityLabel={getStepProgressLabel(step, totalSteps)}>
      {dots}
    </View>
  );
}
