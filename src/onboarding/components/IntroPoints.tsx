import type { ReactElement } from "react";
import { Text, View } from "react-native";
import type { IntroPoint } from "../lib/onboardingSlides";
import { styles } from "./IntroPoints.styles";

export function IntroPoints({ points }: { points: IntroPoint[] }): ReactElement {
  const pointCards: ReactElement[] = [];
  for (const point of points) {
    pointCards.push(
      <View key={point.title} style={styles.pointCard}>
        <View style={styles.pointIconWrap}>
          <Text style={[styles.pointEmoji, { color: point.color }]}>{point.emoji}</Text>
        </View>
        <View style={styles.pointTextWrap}>
          <Text style={styles.pointTitle}>{point.title}</Text>
          <Text style={styles.pointText}>{point.text}</Text>
        </View>
      </View>,
    );
  }

  return <View style={styles.pointsWrap}>{pointCards}</View>;
}
