import { Animated, Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import { spacing } from "../../common/lib/theme";
import { styles } from "./EmergencySheet.styles";
import { useDraggableSheet, type DraggableSheet } from "../../common/hooks/useDraggableSheet";
import type { EmergencyContact } from "../../common/lib/storage";

interface Props {
  open: boolean;
  onClose: () => void;
  primaryContact: EmergencyContact;
  hasPrimaryContact: boolean;
  onCall112: () => void;
  onCallGuardian: () => void;
  onRegisterContact: () => void;
}

export function EmergencySheet({
  open,
  onClose,
  primaryContact,
  hasPrimaryContact,
  onCall112,
  onCallGuardian,
  onRegisterContact,
}: Props) {
  const insets: EdgeInsets = useSafeAreaInsets();
  const sheet: DraggableSheet = useDraggableSheet(open, onClose);

  return (
    <Modal visible={open} transparent animationType="none" onRequestClose={sheet.closeWithAnimation}>
      {/* 어두움은 이 층이 갖는다 — 시트만 움직이고 이 층은 제자리에서 옅어진다. */}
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

          {/* 112 오터치 방지: 즉시 발신하지 않고 확인 팝업을 한 번 거친다. */}
          <Pressable
            onPress={onCall112}
            accessibilityRole="button"
            accessibilityLabel="112 전화"
            style={({ pressed }) => [styles.callButton, pressed && styles.pressed]}
          >
            <View style={styles.callIcon}>
              <Text style={styles.callIconText}>📞</Text>
            </View>
            <View>
              <Text style={styles.callTitle}>112 전화</Text>
              <Text style={styles.callDesc}>누르면 한 번 더 확인 후 연결돼요</Text>
            </View>
          </Pressable>

          {hasPrimaryContact ? (
            <Pressable
              onPress={onCallGuardian}
              accessibilityRole="button"
              accessibilityLabel="보호자에게 연락"
              style={({ pressed }) => [styles.guardianButton, pressed && styles.pressed]}
            >
              <View style={styles.guardianIcon}>
                <Text style={styles.guardianIconText}>☎</Text>
              </View>
              <View style={styles.guardianBody}>
                <Text style={styles.guardianTitle}>보호자에게 연락</Text>
                <Text style={styles.guardianDesc} numberOfLines={1}>
                  {primaryContact.name}
                </Text>
              </View>
            </Pressable>
          ) : (
            <Pressable
              onPress={onRegisterContact}
              accessibilityRole="button"
              accessibilityLabel="보호자 등록하기"
              style={({ pressed }) => [styles.guardianButton, pressed && styles.pressed]}
            >
              <View style={styles.guardianIcon}>
                <Text style={styles.guardianIconText}>☎</Text>
              </View>
              <View style={styles.guardianBody}>
                <Text style={styles.guardianTitle}>보호자 등록하기</Text>
                <Text style={styles.guardianDesc}>긴급 연락처가 없어요</Text>
              </View>
            </Pressable>
          )}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
