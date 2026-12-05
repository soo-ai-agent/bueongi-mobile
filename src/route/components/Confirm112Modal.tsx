import type { ReactElement } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { styles } from "./Confirm112Modal.styles";

interface Props {
  visible: boolean;
  onCancel: () => void;
  onCall: () => void;
}

export function Confirm112Modal({ visible, onCancel, onCall }: Props): ReactElement {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel}>
        <Pressable
          style={styles.dialog}
          onPress={() => {}}
          accessibilityRole="alert"
          accessibilityLabel="112 전화 확인"
        >
          <View style={styles.icon}>
            <Text style={styles.iconText}>📞</Text>
          </View>
          <Text style={styles.title}>112에 전화를 걸까요?</Text>
          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel="112 전화 취소"
              style={({ pressed }: PressableStateCallbackType) => [styles.cancelButton, pressed && styles.pressed]}
            >
              <Text style={styles.cancelText}>취소</Text>
            </Pressable>
            <Pressable
              onPress={onCall}
              accessibilityRole="button"
              accessibilityLabel="112 전화 걸기"
              style={({ pressed }: PressableStateCallbackType) => [styles.callButton, pressed && styles.pressed]}
            >
              <Text style={styles.callText}>📞 전화 걸기</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
