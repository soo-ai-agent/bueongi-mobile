import { Pressable, Text, View } from "react-native";
import { SavedPlaceFormFields } from "./SavedPlaceFormFields";
import { createStyles } from "./SavedPlaceForm.styles";
import { useStyles } from "../../common/lib/theme";

export function SavedPlaceForm({
  form,
  changeFormIcon,
  changeFormLabel,
  cancelForm,
  submitForm,
  onRemove,
}: {
  form: { icon: string; label: string };
  changeFormIcon: (icon: string) => void;
  changeFormLabel: (label: string) => void;
  cancelForm: () => void;
  submitForm: () => Promise<void>;
  onRemove: () => void;
}) {
  const styles = useStyles(createStyles);
  return (
    <View style={styles.form}>
      <SavedPlaceFormFields
        form={form}
        changeFormIcon={changeFormIcon}
        changeFormLabel={changeFormLabel}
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
          onPress={cancelForm}
          accessibilityRole="button"
          style={[styles.formButton, styles.formButtonSecondary]}
        >
          <Text style={styles.formButtonSecondaryText}>취소</Text>
        </Pressable>
        <Pressable
          onPress={() => void submitForm()}
          accessibilityRole="button"
          style={[styles.formButton, styles.formButtonPrimary]}
        >
          <Text style={styles.formButtonPrimaryText}>저장</Text>
        </Pressable>
      </View>
    </View>
  );
}
