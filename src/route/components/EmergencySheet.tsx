import type { ReactElement } from "react";
import { Animated, Modal, Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors, spacing } from "../../common/lib/theme";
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

const ROW_ICON_SIZE: number = 24;
const CALL_ICON: ReactElement = <Icon name={IconName.PHONE} size={ROW_ICON_SIZE} color={colors.white} />;
const GUARDIAN_ICON: ReactElement = <Icon name={IconName.PEOPLE} size={ROW_ICON_SIZE} color={colors.text} />;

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
          <Text style={styles.title} accessibilityRole="header">{EmergencyLabel.TITLE}</Text>

          <Pressable
            onPress={onCall112}
            accessibilityRole="button"
            accessibilityLabel={EmergencyLabel.CALL_112}
            style={({ pressed }: PressableStateCallbackType) => [
              styles.callButton, pressed ? styles.pressed : null
            ]}
          >
            <View style={styles.callIcon}>{CALL_ICON}</View>
            <View style={styles.rowBody}>
              <Text style={styles.callTitle}>{EmergencyLabel.CALL_112}</Text>
              <Text style={styles.callDesc}>{EmergencyLabel.CALL_112_DESCRIPTION}</Text>
            </View>
          </Pressable>

          {guardianAction.isVisible ? (
            <Pressable
              onPress={guardianAction.onPress}
              accessibilityRole="button"
              accessibilityLabel={guardianAction.title}
              style={({ pressed }: PressableStateCallbackType) => [
                styles.guardianButton, pressed ? styles.pressed : null
              ]}
            >
              <View style={styles.guardianIcon}>{GUARDIAN_ICON}</View>
              <View style={styles.rowBody}>
                <Text style={styles.guardianTitle}>{guardianAction.title}</Text>
                <Text style={styles.guardianDesc} numberOfLines={1}>{guardianAction.description}</Text>
              </View>
            </Pressable>
          ) : null}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
