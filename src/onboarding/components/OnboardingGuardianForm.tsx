import type { ReactElement } from "react";
import { TextInput, View } from "react-native";
import { colors } from "../../common/lib/theme";
import { GUARDIAN_NAME_MAX_LENGTH, GuardianLabel } from "../../emergency/enums/emergency";
import { styles } from "./OnboardingGuardianForm.styles";

export function OnboardingGuardianForm({ guardianName, guardianPhone, onChangeName, onChangePhone }: {
  guardianName: string;
  guardianPhone: string;
  onChangeName: (name: string) => void;
  onChangePhone: (phone: string) => void;
}): ReactElement {
  return (
    <View style={styles.form}>
      <TextInput
        placeholder={GuardianLabel.NAME_PLACEHOLDER}
        placeholderTextColor={colors.textMuted}
        value={guardianName}
        onChangeText={onChangeName}
        maxLength={GUARDIAN_NAME_MAX_LENGTH}
        style={styles.input}
      />
      <TextInput
        placeholder={GuardianLabel.PHONE_PLACEHOLDER}
        placeholderTextColor={colors.textMuted}
        value={guardianPhone}
        onChangeText={onChangePhone}
        keyboardType="phone-pad"
        style={styles.input}
      />
    </View>
  );
}
