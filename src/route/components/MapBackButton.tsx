import { Pressable, Text } from "react-native";
import { createStyles } from "./MapBackButton.styles";
import { useStyles } from "../../common/lib/theme";
import { MapBackButtonSize } from "../enums/mapBackButton";

interface Props {
  onPress: () => void;
  size?: MapBackButtonSize;
}

export function MapBackButton({ onPress, size = MapBackButtonSize.REGULAR }: Props) {
  const styles = useStyles(createStyles);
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
