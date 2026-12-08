import type { ReactElement } from "react";
import { Pressable, Text, View, type AccessibilityState, type PressableStateCallbackType } from "react-native";
import { ChipTone } from "../enums/chip";
import type { IconName } from "../enums/icon";
import { styleWhen } from "../lib/styleWhen";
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

function accessibilityStateOf(selected: boolean): AccessibilityState {
  if (selected) {
    return SELECTED_STATE;
  }
  return UNSELECTED_STATE;
}

export function Chip({ label, icon, onPress, tone = ChipTone.NEUTRAL, selected = false }: Props): ReactElement {
  const accessibilityState: AccessibilityState = accessibilityStateOf(selected);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={accessibilityState}
      style={({ pressed }: PressableStateCallbackType) => [
        styles.chip, styleWhen(selected, styles.chipSelected), styleWhen(pressed, styles.pressed),
      ]}
    >
      <View style={TONE_STYLES[tone]}>
        <Icon name={icon} size={CHIP_ICON_SIZE} color={colors.primaryInk} />
      </View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}
