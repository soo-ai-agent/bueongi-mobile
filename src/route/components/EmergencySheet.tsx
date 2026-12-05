import type { ReactElement } from "react";
import { Animated, Modal, Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import { spacing } from "../../common/lib/theme";
import { styles } from "./EmergencySheet.styles";
import { useDraggableSheet } from "../hooks/useDraggableSheet";
import type { DraggableSheet } from "../hooks/useDraggableSheet";
import type { PrimaryGuardian } from "../../emergency/types/emergency";

interface Props {
  visible: boolean;
  onClose: () => void;
  primaryGuardian: PrimaryGuardian;
  onCall112: () => void;
  onCallGuardian: () => void;
  onRegisterGuardian: () => void;
}

export function EmergencySheet({
  visible,
  onClose,
  primaryGuardian,
  onCall112,
  onCallGuardian,
  onRegisterGuardian,
}: Props): ReactElement {
  const insets: EdgeInsets = useSafeAreaInsets();
  const sheet: DraggableSheet = useDraggableSheet(visible, onClose);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={sheet.closeWithAnimation}>
      <Animated.View style={[styles.backdrop, { opacity: sheet.backdropOpacity }]}>
        <Pressable
          style={styles.backdropTouch}
          onPress={sheet.closeWithAnimation}
          accessibilityRole="button"
          accessibilityLabel="긴급 도움 닫기"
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
          <Text style={styles.title}>긴급 도움</Text>

          <Pressable
            onPress={onCall112}
            accessibilityRole="button"
            accessibilityLabel="112 전화"
            style={({ pressed }: PressableStateCallbackType) => [styles.callButton, pressed && styles.pressed]}
          >
            <View style={styles.callIcon}>
              <Text style={styles.callIconText}>📞</Text>
            </View>
            <View>
              <Text style={styles.callTitle}>112 전화</Text>
              <Text style={styles.callDesc}>누르면 한 번 더 확인 후 연결돼요</Text>
            </View>
          </Pressable>

          {primaryGuardian.isRegistered ? (
            <Pressable
              onPress={onCallGuardian}
              accessibilityRole="button"
              accessibilityLabel="보호자에게 연락"
              style={({ pressed }: PressableStateCallbackType) => [styles.guardianButton, pressed && styles.pressed]}
            >
              <View style={styles.guardianIcon}>
                <Text style={styles.guardianIconText}>☎</Text>
              </View>
              <View style={styles.guardianBody}>
                <Text style={styles.guardianTitle}>보호자에게 연락</Text>
                <Text style={styles.guardianDesc} numberOfLines={1}>
                  {primaryGuardian.guardian.name}
                </Text>
              </View>
            </Pressable>
          ) : (
            <Pressable
              onPress={onRegisterGuardian}
              accessibilityRole="button"
              accessibilityLabel="보호자 등록하기"
              style={({ pressed }: PressableStateCallbackType) => [styles.guardianButton, pressed && styles.pressed]}
            >
              <View style={styles.guardianIcon}>
                <Text style={styles.guardianIconText}>☎</Text>
              </View>
              <View style={styles.guardianBody}>
                <Text style={styles.guardianTitle}>보호자 등록하기</Text>
                <Text style={styles.guardianDesc}>등록된 보호자가 없어요</Text>
              </View>
            </Pressable>
          )}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
