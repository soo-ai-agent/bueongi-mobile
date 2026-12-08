import type { ReactElement } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import { BottomSheet } from "../../common/components/BottomSheet";
import { Button } from "../../common/components/Button";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { Icon } from "../../common/components/Icon";
import { ButtonVariant } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { ShareSheetLabel } from "../enums/share";
import { useLinkCopy } from "../hooks/useLinkCopy";
import type { LinkCopy } from "../hooks/useLinkCopy";
import { styles } from "./ShareSheet.styles";

interface Props {
  visible: boolean;
  shareUrl: string;
  onSend: () => void;
  onLater: () => void;
}

const POINT_ICON_SIZE: number = 20;

const POINTS: ReactElement = (
  <View style={styles.points}>
    <View style={styles.point}>
      <Icon name={IconName.REFRESH} size={POINT_ICON_SIZE} color={colors.primary} />
      <Text style={styles.pointText}>{ShareSheetLabel.POINT_INTERVAL}</Text>
    </View>
    <View style={styles.point}>
      <Icon name={IconName.HOME} size={POINT_ICON_SIZE} color={colors.primary} />
      <Text style={styles.pointText}>{ShareSheetLabel.POINT_END}</Text>
    </View>
    <View style={styles.point}>
      <Icon name={IconName.POLICE} size={POINT_ICON_SIZE} color={colors.primary} />
      <Text style={styles.pointText}>{ShareSheetLabel.POINT_TRUST}</Text>
    </View>
  </View>
);

function getCopyLabel(isCopied: boolean): string {
  if (isCopied) {
    return ShareSheetLabel.COPIED;
  }
  return ShareSheetLabel.COPY;
}

function getLinkText(shareUrl: string): string {
  if (shareUrl === "") {
    return ShareSheetLabel.LINK_PREPARING;
  }
  return shareUrl;
}

export function ShareSheet({ visible, shareUrl, onSend, onLater }: Props): ReactElement {
  const insets: EdgeInsets = useSafeAreaInsets();
  const { isCopied, copy }: LinkCopy = useLinkCopy(shareUrl);
  const copyLabel: string = getCopyLabel(isCopied);
  const isLinkPreparing: boolean = shareUrl === "";
  const linkText: string = getLinkText(shareUrl);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onLater}>
      <View style={styles.scrim}>
        <Pressable
          style={styles.scrimTouch} onPress={onLater} accessibilityRole="button"
          accessibilityLabel={ShareSheetLabel.LATER}
        />
        <View accessibilityViewIsModal>
          <BottomSheet>
            <View style={styles.intro}>
              <Text style={styles.title} accessibilityRole="header">{ShareSheetLabel.TITLE}</Text>
              <Text style={styles.description}>{ShareSheetLabel.DESCRIPTION}</Text>
            </View>
            {POINTS}
            <View style={styles.linkGroup}>
              <Text style={styles.linkLabel}>{ShareSheetLabel.LINK}</Text>
              <View style={styles.linkField}>
                <Text style={styles.linkText} numberOfLines={1} selectable>
                  {linkText}
                </Text>
                <Pressable
                  onPress={() => void copy()} disabled={isLinkPreparing} accessibilityRole="button"
                  accessibilityLabel={copyLabel}
                  style={({ pressed }: PressableStateCallbackType) => [
                    styles.copy,
                    getStyleWhen(pressed, styles.pressed),
                  ]}
                >
                  <Text style={styles.copyText}>{copyLabel}</Text>
                </Pressable>
              </View>
            </View>
            <View style={styles.actions}>
              <Button {...BASIC_BUTTON} label={ShareSheetLabel.SEND} onPress={onSend} disabled={isLinkPreparing} />
              <Button {...BASIC_BUTTON} label={ShareSheetLabel.LATER} variant={ButtonVariant.TEXT} onPress={onLater} />
            </View>
          </BottomSheet>
          <View style={[styles.bottomInset, { height: insets.bottom }]} />
        </View>
      </View>
    </Modal>
  );
}
