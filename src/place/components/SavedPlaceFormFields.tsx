import type { ReactElement } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { colors } from "../../common/lib/theme";
import { styles } from "./SavedPlaceFormFields.styles";
import { SAVED_PLACE_ICON_PRESETS } from "../enums/savedPlaceForm";

const ICON_MAX_LENGTH: number = 8;
const LABEL_MAX_LENGTH: number = 12;

export function SavedPlaceFormFields({ form, changeFormIcon, changeFormLabel }: {
  form: { icon: string; label: string };
  changeFormIcon: (icon: string) => void;
  changeFormLabel: (label: string) => void;
}): ReactElement {
  const presetButtons: ReactElement[] = [];
  for (const preset of SAVED_PLACE_ICON_PRESETS) {
    const isSelected: boolean = form.icon === preset;
    presetButtons.push(
      <Pressable
        key={preset}
        onPress={() => changeFormIcon(preset)}
        accessibilityRole="button"
        accessibilityLabel={`이모지 ${preset} 선택`}
        style={[styles.iconPreset, isSelected && styles.iconPresetSelected]}
      >
        <Text style={styles.iconPresetText}>{preset}</Text>
      </Pressable>
    );
  }

  return (
    <>
      <View style={styles.iconPresets}>
        {presetButtons}
      </View>
      <View style={styles.formInputs}>
        <TextInput
          value={form.icon}
          onChangeText={changeFormIcon}
          placeholder="이모지"
          placeholderTextColor={colors.textMuted}
          maxLength={ICON_MAX_LENGTH}
          style={[styles.input, styles.iconInput]}
        />
        <TextInput
          value={form.label}
          onChangeText={changeFormLabel}
          placeholder="이름 (예: 헬스장)"
          placeholderTextColor={colors.textMuted}
          maxLength={LABEL_MAX_LENGTH}
          style={[styles.input, styles.labelInput]}
        />
      </View>
    </>
  );
}
