import { StyleSheet, type ImageStyle, type StyleProp, type ViewStyle } from "react-native";

export const OWL_FRAME_COUNT: number = 8;
const PERCENT: number = 100;

export const styles = StyleSheet.create({
  window: { overflow: "hidden" },
});

function getFrameStyle(frame: number): ImageStyle {
  const sheetWidthPercent: number = OWL_FRAME_COUNT * PERCENT;
  const shiftLeftPercent: number = (-frame * PERCENT) / OWL_FRAME_COUNT;
  return { width: `${sheetWidthPercent}%`, height: "100%", transform: [{ translateX: `${shiftLeftPercent}%` }] };
}

export const FRAME_STYLES: ImageStyle[] = Array.from(
  { length: OWL_FRAME_COUNT },
  (_: unknown, frame: number): ImageStyle => getFrameStyle(frame)
);

export function getWindowStyle(style: StyleProp<ViewStyle>): StyleProp<ViewStyle> {
  return [styles.window, style];
}
