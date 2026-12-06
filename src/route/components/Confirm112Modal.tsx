import type { ReactElement } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { EmergencyLabel } from "../enums/emergencySheet";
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
          accessibilityLabel={EmergencyLabel.CONFIRM_112_LABEL}
        >
          <View style={styles.icon}>
            <Text style={styles.iconText}>{EmergencyLabel.CALL_ICON}</Text>
          </View>
          <Text style={styles.title}>{EmergencyLabel.CONFIRM_112_TITLE}</Text>
          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel={EmergencyLabel.CANCEL_112_LABEL}
              style={({ pressed }: PressableStateCallbackType) => [styles.cancelButton, pressed && styles.pressed]}
            >
              <Text style={styles.cancelText}>{EmergencyLabel.CANCEL}</Text>
            </Pressable>
            <Pressable
              onPress={onCall}
              accessibilityRole="button"
              accessibilityLabel={EmergencyLabel.DIAL_112_LABEL}
              style={({ pressed }: PressableStateCallbackType) => [styles.callButton, pressed && styles.pressed]}
            >
              <Text style={styles.callText}>{EmergencyLabel.DIAL_112}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
