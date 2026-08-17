import { Pressable, Text } from "react-native";
import { styles } from "./PrimaryButton.styles";

/** 온보딩 주 버튼 — 슬라이드·권한·보호자 단계가 같은 모양을 쓴다. */
export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  // 생략하면 눌리는 버튼이다.
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.cta,
        pressed && styles.ctaPressed,
        disabled && styles.ctaDisabled,
      ]}
    >
      <Text style={styles.ctaText}>{label}</Text>
    </Pressable>
  );
}
