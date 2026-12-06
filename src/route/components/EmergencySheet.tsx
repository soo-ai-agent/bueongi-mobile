import type { ReactElement } from "react";
import { Animated, Modal, Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import { spacing } from "../../common/lib/theme";
import { styles } from "./EmergencySheet.styles";
import { useDraggableSheet } from "../hooks/useDraggableSheet";
import type { DraggableSheet } from "../hooks/useDraggableSheet";
import { EmergencyLabel } from "../enums/emergencySheet";
import type { GuardianAction } from "../types/navigation";

interface Props {
  visible: boolean;
  onClose: () => void;
  guardianAction: GuardianAction;
  onCall112: () => void;
}

export function EmergencySheet({ visible, onClose, guardianAction, onCall112 }: Props): ReactElement {
  const insets: EdgeInsets = useSafeAreaInsets();
  const sheet: DraggableSheet = useDraggableSheet(visible, onClose);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={sheet.closeWithAnimation}>
      <Animated.View style={[styles.backdrop, { opacity: sheet.backdropOpacity }]}>
        <Pressable
          style={styles.backdropTouch}
          onPress={sheet.closeWithAnimation}
          accessibilityRole="button"
          accessibilityLabel={EmergencyLabel.CLOSE}
        />
        <Animated.View
          style={[
            styles.sheet,
            { paddingBottom: spacing(6) + insets.bottom },
            { transform: [{ translateY: sheet.translateY }] },
          ]}
          onLayout={sheet.measureSheet}
          {...sheet.panHandlers}
        >
          <View style={styles.handle} />
          <Text style={styles.title}>{EmergencyLabel.TITLE}</Text>

          <Pressable
            onPress={onCall112}
            accessibilityRole="button"
            accessibilityLabel={EmergencyLabel.CALL_112}
            style={({ pressed }: PressableStateCallbackType) => [styles.callButton, pressed && styles.pressed]}
          >
            <View style={styles.callIcon}>
              <Text style={styles.callIconText}>{EmergencyLabel.CALL_ICON}</Text>
            </View>
            <View>
              <Text style={styles.callTitle}>{EmergencyLabel.CALL_112}</Text>
              <Text style={styles.callDesc}>{EmergencyLabel.CALL_112_DESCRIPTION}</Text>
            </View>
          </Pressable>

          {guardianAction.isVisible && (
            <Pressable
              onPress={guardianAction.onPress}
              accessibilityRole="button"
              accessibilityLabel={guardianAction.title}
              style={({ pressed }: PressableStateCallbackType) => [styles.guardianButton, pressed && styles.pressed]}
            >
              <View style={styles.guardianIcon}>
                <Text style={styles.guardianIconText}>{EmergencyLabel.GUARDIAN_ICON}</Text>
              </View>
              <View style={styles.guardianBody}>
                <Text style={styles.guardianTitle}>{guardianAction.title}</Text>
                <Text style={styles.guardianDesc} numberOfLines={1}>{guardianAction.description}</Text>
              </View>
            </Pressable>
          )}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
