import type { ReactElement } from "react";
import { Modal, Text, View } from "react-native";
import { ButtonVariant } from "../enums/button";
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
  primaryVariant: ButtonVariant;
  onDismiss: () => void;
}

export function ConfirmSheet({
  visible,
  title,
  body,
  primaryText,
  secondaryText,
  onPrimary,
  onSecondary,
  primaryVariant,
  onDismiss,
}: Props): ReactElement {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.scrim}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <View style={styles.texts}>
            <Text style={styles.title} accessibilityRole="header">{title}</Text>
            <Text style={styles.body}>{body}</Text>
          </View>
          <View style={styles.actions}>
            <Button {...BASIC_BUTTON} label={primaryText} variant={primaryVariant} onPress={onPrimary} />
            <Button {...BASIC_BUTTON} label={secondaryText} variant={ButtonVariant.SECONDARY} onPress={onSecondary} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
