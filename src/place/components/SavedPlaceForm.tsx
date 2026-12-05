import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import { SavedPlaceFormFields } from "./SavedPlaceFormFields";
import { styles } from "./SavedPlaceForm.styles";

export function SavedPlaceForm({ form, onChangeIcon, onChangeLabel, onCancel, onSubmit, onRemove }: {
  form: { icon: string; label: string };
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
          style={[styles.formButton, styles.formButtonDanger]}
        >
          <Text style={styles.formButtonDangerText}>삭제</Text>
        </Pressable>
        <Pressable
          onPress={onCancel}
          accessibilityRole="button"
          style={[styles.formButton, styles.formButtonSecondary]}
        >
          <Text style={styles.formButtonSecondaryText}>취소</Text>
        </Pressable>
        <Pressable
          onPress={() => void onSubmit()}
          accessibilityRole="button"
          style={[styles.formButton, styles.formButtonPrimary]}
        >
          <Text style={styles.formButtonPrimaryText}>저장</Text>
        </Pressable>
      </View>
    </View>
  );
}
