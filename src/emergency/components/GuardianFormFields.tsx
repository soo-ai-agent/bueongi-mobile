import type { ReactElement } from "react";
import { TextInput } from "react-native";
import type { StyleProp, TextStyle } from "react-native";
import { colors } from "../../common/lib/theme";
import { GUARDIAN_NAME_MAX_LENGTH, GuardianLabel } from "../enums/emergency";

interface Props {
  guardianName: string;
  guardianPhone: string;
  onChangeName: (name: string) => void;
  onChangePhone: (phone: string) => void;
  inputStyle: StyleProp<TextStyle>;
  shouldFocusName: boolean;
}

export function GuardianFormFields({
  guardianName, guardianPhone, onChangeName, onChangePhone, inputStyle, shouldFocusName
}: Props): ReactElement {
  return (
    <>
      <TextInput
        autoFocus={shouldFocusName}
        placeholder={GuardianLabel.NAME_PLACEHOLDER}
        placeholderTextColor={colors.textMuted}
        value={guardianName}
        onChangeText={onChangeName}
        maxLength={GUARDIAN_NAME_MAX_LENGTH}
        style={inputStyle}
      />
      <TextInput
        placeholder={GuardianLabel.PHONE_PLACEHOLDER}
        placeholderTextColor={colors.textMuted}
        value={guardianPhone}
        onChangeText={onChangePhone}
        keyboardType="phone-pad"
        style={inputStyle}
      />
    </>
  );
}
