import type { ReactElement } from "react";
import { Pressable, Text, View, type AccessibilityState, type PressableStateCallbackType } from "react-native";
import { ChipTone } from "../enums/chip";
import type { IconName } from "../enums/icon";
import { colors } from "../lib/theme";
import { Icon } from "./Icon";
import { CHIP_ICON_SIZE, TONE_STYLES, styles } from "./Chip.styles";

interface Props {
  label: string;
  icon: IconName;
  onPress: () => void;
  tone?: ChipTone;
  selected?: boolean;
}

const UNSELECTED_STATE: AccessibilityState = { selected: false };
const SELECTED_STATE: AccessibilityState = { selected: true };

export function Chip({ label, icon, onPress, tone = ChipTone.NEUTRAL, selected = false }: Props): ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected ? SELECTED_STATE : UNSELECTED_STATE}
      style={({ pressed }: PressableStateCallbackType) => [
        styles.chip, selected ? styles.chipSelected : null, pressed ? styles.pressed : null,
      ]}
    >
      <View style={TONE_STYLES[tone]}>
        <Icon name={icon} size={CHIP_ICON_SIZE} color={colors.primaryInk} />
      </View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}
