import type { ReactElement } from "react";
import { Pressable, Text } from "react-native";
import { styles } from "./MapBackButton.styles";
import { MapBackButtonSize } from "../enums/mapBackButton";

interface Props {
  onPress: () => void;
  size?: MapBackButtonSize;
}

export function MapBackButton({ onPress, size = MapBackButtonSize.REGULAR }: Props): ReactElement {
  const isLarge: boolean = size === MapBackButtonSize.LARGE;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="뒤로 가기"
      style={[styles.button, isLarge && styles.largeButton]}
    >
      <Text style={[styles.text, isLarge && styles.largeText]}>‹</Text>
    </Pressable>
  );
}
