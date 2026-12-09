import { StyleSheet, type DimensionValue, type ViewStyle, type StyleProp } from "react-native";
import { colors, radius } from "../../common/lib/theme";
import { IntroductionSlideKey } from "../enums/introductionSlide";

const BACK_GLOW_SIZE: number = 320;
const FRAME_PADDING: number = 6;
const FRAME_WIDTH: number = 238;
const FRAME_HEIGHT: number = 501;
const FRAME_RADIUS: number = 32;
const SCREEN_RADIUS: number = 26;
const HIGHLIGHT_RADIUS: number = 14;
const GLOW_WIDTH: number = 5;

function getPercent(value: number, total: number): DimensionValue {
  return `${(value / total) * 100}%`;
}

function getHighlight(left: number, top: number, width: number, height: number): ViewStyle {
  return {
    left: getPercent(left, FRAME_WIDTH),
    top: getPercent(top, FRAME_HEIGHT),
    width: getPercent(width, FRAME_WIDTH),
    height: getPercent(height, FRAME_HEIGHT),
  };
}

export const styles = StyleSheet.create({
  main: { flex: 1, minHeight: 0, alignItems: "center", justifyContent: "center" },
  backGlow: {
    position: "absolute",
    width: BACK_GLOW_SIZE,
    height: BACK_GLOW_SIZE,
    borderRadius: radius.full,
    backgroundColor: colors.sheet,
  },
  frame: {
    height: "100%",
    maxHeight: FRAME_HEIGHT,
    aspectRatio: FRAME_WIDTH / FRAME_HEIGHT,
    padding: FRAME_PADDING,
    backgroundColor: colors.panel,
    borderRadius: FRAME_RADIUS,
    shadowColor: colors.shadow,
    shadowOpacity: 0.6,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 24 },
    elevation: 12,
  },
  screen: { width: "100%", height: "100%", borderRadius: SCREEN_RADIUS },
  highlight: { position: "absolute" },
  highlightGlow: {
    position: "absolute",
    top: -GLOW_WIDTH,
    right: -GLOW_WIDTH,
    bottom: -GLOW_WIDTH,
    left: -GLOW_WIDTH,
    borderWidth: GLOW_WIDTH,
    borderColor: colors.primaryGlass,
    borderRadius: HIGHLIGHT_RADIUS + GLOW_WIDTH,
  },
  highlightBorder: { flex: 1, borderWidth: 2, borderColor: colors.primary, borderRadius: HIGHLIGHT_RADIUS },
});

const HIGHLIGHT_STYLES: Record<IntroductionSlideKey, ViewStyle> = StyleSheet.create({
  [IntroductionSlideKey.ROUTES]: getHighlight(15, 272, 209, 54),
  [IntroductionSlideKey.GUIDE]: getHighlight(12, 11, 213, 77),
  [IntroductionSlideKey.GUARDIAN]: getHighlight(11, 261, 216, 45),
});

export function getHighlightStyle(key: IntroductionSlideKey): StyleProp<ViewStyle> {
  return [styles.highlight, HIGHLIGHT_STYLES[key]];
}
