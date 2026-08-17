import { Modal, Pressable, Text, View } from "react-native";
import type { ConfirmDialogOptions } from "../../lib/confirmDialog";
import { styles } from "./ConfirmModal.styles";

interface Props {
  open: boolean;
  options: ConfirmDialogOptions;
  onCancel: () => void;
  onConfirm: () => void;
}

/** 앱 디자인의 공통 확인 팝업 — OS 기본 Alert 대신 쓴다(Confirm112Modal 과 같은 결의 카드). */
export function ConfirmModal({ open, options, onCancel, onConfirm }: Props) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel}>
        <Pressable
          style={styles.dialog}
          onPress={() => {}}
          accessibilityRole="alert"
          accessibilityLabel={options.title}
        >
          <View style={styles.icon}>
            <Text style={styles.iconText}>{options.icon}</Text>
          </View>
          <Text style={styles.title}>{options.title}</Text>
          {options.body !== "" && <Text style={styles.body}>{options.body}</Text>}
          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel={options.cancelText}
              style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}
            >
              <Text style={styles.cancelText}>{options.cancelText}</Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              accessibilityRole="button"
              accessibilityLabel={options.confirmText}
              style={({ pressed }) => [
                styles.confirmButton,
                options.destructive && styles.confirmButtonDanger,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.confirmText, options.destructive && styles.confirmTextDanger]}>
                {options.confirmText}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
