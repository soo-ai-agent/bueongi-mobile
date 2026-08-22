import type { ReactNode } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { styles } from "./FormModal.styles";

interface Props {
  open: boolean;
  title: string;
  submitText: string;
  cancelText: string;
  onCancel: () => void;
  onSubmit: () => void;
  children: ReactNode;
}

/** 입력을 받는 공통 팝업 — 확인 팝업(ConfirmModal)과 같은 결의 카드에 입력칸만 얹는다. */
export function FormModal({
  open,
  title,
  submitText,
  cancelText,
  onCancel,
  onSubmit,
  children,
}: Props) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onCancel}>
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
