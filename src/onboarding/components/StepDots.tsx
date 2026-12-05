import type { ReactElement } from "react";
import { View } from "react-native";
import { TOTAL_STEPS } from "../lib/onboardingSlides";
import { styles } from "./StepDots.styles";

export function StepDots({ step }: { step: number }): ReactElement {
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

  return <View style={styles.dots}>{dots}</View>;
}
