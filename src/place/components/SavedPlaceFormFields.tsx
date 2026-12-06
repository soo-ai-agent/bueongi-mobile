import type { ReactElement } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { colors } from "../../common/lib/theme";
import { styles } from "./SavedPlaceFormFields.styles";
import type { SavedPlaceFormInput } from "../types/place";
import {
  iconPresetLabelOf, SAVED_PLACE_ICON_MAX_LENGTH, SAVED_PLACE_ICON_PRESETS, SAVED_PLACE_LABEL_MAX_LENGTH,
  SavedPlaceLabel
} from "../enums/savedPlaceForm";

export function SavedPlaceFormFields({ form, onChangeIcon, onChangeLabel }: {
  form: SavedPlaceFormInput;
  onChangeIcon: (icon: string) => void;
  onChangeLabel: (label: string) => void;
}): ReactElement {
  const presetButtons: ReactElement[] = [];
  for (const preset of SAVED_PLACE_ICON_PRESETS) {
    const isSelected: boolean = form.icon === preset;
    presetButtons.push(
      <Pressable
        key={preset}
        onPress={() => onChangeIcon(preset)}
        accessibilityRole="button"
        accessibilityLabel={iconPresetLabelOf(preset)}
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
          onChangeText={onChangeIcon}
          placeholder={SavedPlaceLabel.ICON_PLACEHOLDER}
          placeholderTextColor={colors.textMuted}
          maxLength={SAVED_PLACE_ICON_MAX_LENGTH}
          style={[styles.input, styles.iconInput]}
        />
        <TextInput
          value={form.label}
          onChangeText={onChangeLabel}
          placeholder={SavedPlaceLabel.LABEL_PLACEHOLDER}
          placeholderTextColor={colors.textMuted}
          maxLength={SAVED_PLACE_LABEL_MAX_LENGTH}
          style={[styles.input, styles.labelInput]}
        />
      </View>
    </>
  );
}
