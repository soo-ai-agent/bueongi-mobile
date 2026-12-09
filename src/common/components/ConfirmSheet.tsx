import type { ReactElement } from "react";
import { Modal, Text, View } from "react-native";
import { ButtonKind } from "../enums/button";
import { Button } from "./Button";
import { BASIC_BUTTON } from "../lib/basicButton";
import { styles } from "./ConfirmSheet.styles";

interface Props {
  visible: boolean;
  title: string;
  body: string;
  primaryText: string;
  secondaryText: string;
  onPrimary: () => void;
  onSecondary: () => void;
  primaryKind: ButtonKind;
  onClose: () => void;
}

export function ConfirmSheet({
  visible,
  title,
  body,
  primaryText,
  secondaryText,
  onPrimary,
  onSecondary,
  primaryKind,
  onClose,
}: Props): ReactElement {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <View style={styles.texts}>
            <Text style={styles.title} accessibilityRole="header">{title}</Text>
            <Text style={styles.body}>{body}</Text>
          </View>
          <View style={styles.actions}>
            <Button {...BASIC_BUTTON} label={primaryText} kind={primaryKind} onPress={onPrimary} />
            <Button {...BASIC_BUTTON} label={secondaryText} kind={ButtonKind.SECONDARY} onPress={onSecondary} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
