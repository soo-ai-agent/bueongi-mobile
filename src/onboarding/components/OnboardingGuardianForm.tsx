import type { ReactElement } from "react";
import { TextInput, View } from "react-native";
import { colors } from "../../common/lib/theme";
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
        placeholder="이름 (예: 엄마)"
        placeholderTextColor={colors.textMuted}
        value={guardianName}
        onChangeText={onChangeName}
        maxLength={20}
        style={styles.input}
      />
      <TextInput
        placeholder="전화번호 (예: 010-1234-5678)"
        placeholderTextColor={colors.textMuted}
        value={guardianPhone}
        onChangeText={onChangePhone}
        keyboardType="phone-pad"
        style={styles.input}
      />
    </View>
  );
}
