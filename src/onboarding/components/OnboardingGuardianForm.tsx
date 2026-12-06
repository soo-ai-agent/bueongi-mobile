import type { ReactElement } from "react";
import { View } from "react-native";
import { GuardianFormFields } from "../../emergency/components/GuardianFormFields";
import { styles } from "./OnboardingGuardianForm.styles";

export function OnboardingGuardianForm({ guardianName, guardianPhone, onChangeName, onChangePhone }: {
  guardianName: string;
  guardianPhone: string;
  onChangeName: (name: string) => void;
  onChangePhone: (phone: string) => void;
}): ReactElement {
  return (
    <View style={styles.form}>
      <GuardianFormFields
        guardianName={guardianName}
        guardianPhone={guardianPhone}
        onChangeName={onChangeName}
        onChangePhone={onChangePhone}
        inputStyle={styles.input}
        shouldFocusName={false}
      />
    </View>
  );
}
