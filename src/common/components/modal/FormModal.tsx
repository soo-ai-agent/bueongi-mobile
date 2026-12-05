import type { ReactNode } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { createStyles } from "./FormModal.styles";
import { useStyles } from "../../lib/theme";

interface Props {
  visible: boolean;
  title: string;
  submitText: string;
  cancelText: string;
  onCancel: () => void;
  onSubmit: () => void;
  children: ReactNode;
}

export function FormModal({
  visible,
  title,
  submitText,
  cancelText,
  onCancel,
  onSubmit,
  children,
}: Props) {
  const styles = useStyles(createStyles);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel} accessibilityLabel={cancelText}>
        <Pressable style={styles.dialog} onPress={() => {}} accessibilityLabel={title}>
          <Text style={styles.title}>{title}</Text>
          <View style={styles.body}>{children}</View>
          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel={cancelText}
              style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}
            >
              <Text style={styles.cancelText}>{cancelText}</Text>
            </Pressable>
            <Pressable
              onPress={onSubmit}
              accessibilityRole="button"
              accessibilityLabel={submitText}
              style={({ pressed }) => [styles.submitButton, pressed && styles.pressed]}
            >
              <Text style={styles.submitText}>{submitText}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
