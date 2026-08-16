import { Pressable, Text } from "react-native";
import { styles } from "./MapBackButton.styles";
import { MapBackButtonSize } from "../../enums/common/map";

interface Props {
  onPress: () => void;
  size?: MapBackButtonSize;
}

export function MapBackButton({
  onPress,
  size = MapBackButtonSize.REGULAR,
}: Props) {
  const large = size === MapBackButtonSize.LARGE;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="뒤로 가기"
      style={[styles.button, large && styles.largeButton]}
    >
      <Text style={[styles.text, large && styles.largeText]}>‹</Text>
    </Pressable>
  );
}
