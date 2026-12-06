import type { ReactElement } from "react";
import { Pressable, Text, View, type PressableStateCallbackType } from "react-native";
import { SavedPlaceLabel } from "../enums/savedPlaceForm";
import type { SavedPlaceFormInput } from "../types/place";
import { SavedPlaceFormFields } from "./SavedPlaceFormFields";
import { styles } from "./SavedPlaceForm.styles";

export function SavedPlaceForm({ form, onChangeIcon, onChangeLabel, onCancel, onSubmit, onRemove }: {
  form: SavedPlaceFormInput;
  onChangeIcon: (icon: string) => void;
  onChangeLabel: (label: string) => void;
  onCancel: () => void;
  onSubmit: () => Promise<void>;
  onRemove: () => void;
}): ReactElement {
  return (
    <View style={styles.form}>
      <SavedPlaceFormFields
        form={form}
        onChangeIcon={onChangeIcon}
        onChangeLabel={onChangeLabel}
      />
      <View style={styles.formActions}>
        <Pressable
          onPress={onRemove}
          accessibilityRole="button"
          style={({ pressed }: PressableStateCallbackType) => [
            styles.formButton, styles.formButtonDanger, pressed ? styles.pressed : null,
          ]}
        >
          <Text style={styles.formButtonDangerText}>{SavedPlaceLabel.REMOVE}</Text>
        </Pressable>
        <Pressable
          onPress={onCancel}
          accessibilityRole="button"
          style={({ pressed }: PressableStateCallbackType) => [
            styles.formButton, styles.formButtonSecondary, pressed ? styles.pressed : null,
          ]}
        >
          <Text style={styles.formButtonSecondaryText}>{SavedPlaceLabel.CANCEL}</Text>
        </Pressable>
        <Pressable
          onPress={() => void onSubmit()}
          accessibilityRole="button"
          style={({ pressed }: PressableStateCallbackType) => [
            styles.formButton, styles.formButtonPrimary, pressed ? styles.pressed : null,
          ]}
        >
          <Text style={styles.formButtonPrimaryText}>{SavedPlaceLabel.SAVE}</Text>
        </Pressable>
      </View>
    </View>
  );
}
