import type { ReactElement } from "react";
import { Image, View } from "react-native";
import type { IntroductionSlide } from "../lib/onboardingSlides";
import { getHighlightStyle, styles } from "./IntroductionPhone.styles";

export function IntroductionPhone({ slide }: { slide: IntroductionSlide }): ReactElement {
  return (
    <View style={styles.main}>
      <View style={styles.backGlow} />
      <View style={styles.frame}>
        <Image source={slide.image} resizeMode="cover" accessibilityLabel={slide.imageLabel} style={styles.screen} />
        <View style={getHighlightStyle(slide.key)} pointerEvents="none">
          <View style={styles.highlightGlow} />
          <View style={styles.highlightBorder} />
        </View>
      </View>
    </View>
  );
}
