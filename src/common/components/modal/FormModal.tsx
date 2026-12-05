import type { ReactElement, ReactNode } from "react";
import { Modal, Pressable, Text, View, type PressableStateCallbackType } from "react-native";
import { styles } from "./FormModal.styles";

interface Props {
  visible: boolean;
  title: string;
  submitText: string;
  cancelText: string;
  onCancel: () => void;
  onSubmit: () => void;
  children: ReactNode;
}

function keepOpenOnDialogPress(): void {}

export function FormModal({
  visible,
  title,
  submitText,
  cancelText,
  onCancel,
  onSubmit,
  children,
}: Props): ReactElement {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel} accessibilityLabel={cancelText}>
        <Pressable style={styles.dialog} onPress={keepOpenOnDialogPress} accessibilityLabel={title}>
          <Text style={styles.title}>{title}</Text>
          <View style={styles.body}>{children}</View>
          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel={cancelText}
              style={({ pressed }: PressableStateCallbackType) => [styles.cancelButton, pressed && styles.pressed]}
            >
              <Text style={styles.cancelText}>{cancelText}</Text>
            </Pressable>
            <Pressable
              onPress={onSubmit}
              accessibilityRole="button"
              accessibilityLabel={submitText}
              style={({ pressed }: PressableStateCallbackType) => [styles.submitButton, pressed && styles.pressed]}
            >
              <Text style={styles.submitText}>{submitText}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
