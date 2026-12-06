import { StyleSheet, type ImageStyle } from "react-native";

export const OWL_FRAME_COUNT: number = 8;
const PERCENT: number = 100;

export const styles = StyleSheet.create({
  window: { overflow: "hidden" },
});

export const FRAME_STYLES: ImageStyle[] = Array.from(
  { length: OWL_FRAME_COUNT },
  (_: unknown, frame: number): ImageStyle => ({
    width: `${OWL_FRAME_COUNT * PERCENT}%`, height: "100%",
    transform: [{ translateX: `${(-frame * PERCENT) / OWL_FRAME_COUNT}%` }]
  })
);
