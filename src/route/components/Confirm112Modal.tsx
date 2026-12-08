import type { ReactElement } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import { BottomSheet } from "../../common/components/BottomSheet";
import { Button } from "../../common/components/Button";
import { Icon } from "../../common/components/Icon";
import { ButtonVariant } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import { EmergencyLabel } from "../enums/emergency";
import { styles } from "./Confirm112Modal.styles";

interface Props {
  visible: boolean;
  isSharing: boolean;
  address: string;
  awayText: string;
  onCancel: () => void;
  onCall: () => void;
}

const PHONE_ICON_SIZE: number = 28;
const PHONE_ICON: ReactElement = <Icon name={IconName.PHONE} size={PHONE_ICON_SIZE} color={colors.dangerText} />;
const SHARE_NOTICE: ReactElement = (
  <View style={styles.shareNotice}>
    <View style={styles.shareDot} />
    <Text style={styles.shareText}>{EmergencyLabel.SHARE_CONTINUES}</Text>
  </View>
);

function locationTextsOf(address: string, awayText: string): ReactElement {
  if (address === "") {
    return <Text style={styles.locationText}>{awayText}</Text>;
  }
  return (
    <>
      <Text style={styles.locationText}>{address}</Text>
      <Text style={styles.locationAway}>{awayText}</Text>
    </>
  );
}

export function Confirm112Modal({ visible, isSharing, address, awayText, onCancel, onCall }: Props): ReactElement {
  const insets: EdgeInsets = useSafeAreaInsets();
  const locationTexts: ReactElement = locationTextsOf(address, awayText);
  const shareNoticeView = (): ReactElement | null => {
    if (!isSharing) {
      return null;
    }
    return SHARE_NOTICE;
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.scrim}>
        <Pressable
          style={styles.scrimTouch}
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel={EmergencyLabel.CANCEL_112_LABEL}
        />
        <View accessibilityViewIsModal>
          <BottomSheet>
            <View style={styles.intro}>
              <View style={styles.icon}>{PHONE_ICON}</View>
              <Text style={styles.title} accessibilityRole="header">{EmergencyLabel.CONFIRM_112_TITLE}</Text>
              <Text style={styles.body}>{EmergencyLabel.CONFIRM_112_BODY}</Text>
            </View>
            <View style={styles.location}>
              <Text style={styles.locationLabel}>{EmergencyLabel.LOCATION}</Text>
              {locationTexts}
            </View>
            {shareNoticeView()}
            <View style={styles.actions}>
              <Button
                label={EmergencyLabel.DIAL_112} variant={ButtonVariant.DANGER} icon={IconName.PHONE} onPress={onCall}
              />
              <Button label={EmergencyLabel.CANCEL} variant={ButtonVariant.TEXT} onPress={onCancel} />
            </View>
          </BottomSheet>
          <View style={[styles.bottomInset, { height: insets.bottom }]} />
        </View>
      </View>
    </Modal>
  );
}
