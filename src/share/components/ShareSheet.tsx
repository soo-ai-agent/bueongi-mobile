import type { ReactElement } from "react";
import { Modal, Pressable, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import { BottomSheet } from "../../common/components/BottomSheet";
import { Button } from "../../common/components/Button";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { Icon } from "../../common/components/Icon";
import { ButtonKind } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import { colors, PRESSED_OPACITY } from "../../common/lib/theme";
import { ShareSheetLabel } from "../enums/share";
import { useLinkCopy } from "../hooks/useLinkCopy";
import type { LinkCopy } from "../hooks/useLinkCopy";
import { getBottomInsetStyle, styles } from "./ShareSheet.styles";

interface Props {
  visible: boolean;
  shareUrl: string;
  onSend: () => void;
  onLater: () => void;
}

const POINT_ICON_SIZE: number = 20;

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
      <View style={styles.backdrop}>
        <Pressable
          style={styles.backdropTouch} onPress={onLater} accessibilityRole="button"
          accessibilityLabel={ShareSheetLabel.LATER}
        />
        <View accessibilityViewIsModal>
          <BottomSheet>
            <View style={styles.introduction}>
              <Text style={styles.title} accessibilityRole="header">{ShareSheetLabel.TITLE}</Text>
              <Text style={styles.description}>{ShareSheetLabel.DESCRIPTION}</Text>
            </View>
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
            <View style={styles.linkGroup}>
              <Text style={styles.linkLabel}>{ShareSheetLabel.LINK}</Text>
              <View style={styles.linkField}>
                <Text style={styles.linkText} numberOfLines={1} selectable>
                  {linkText}
                </Text>
                <TouchableOpacity
                  onPress={() => void copy()} disabled={isLinkPreparing} accessibilityRole="button"
                  accessibilityLabel={copyLabel}
                  activeOpacity={PRESSED_OPACITY}
                  style={styles.copy}
                >
                  <Text style={styles.copyText}>{copyLabel}</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.actions}>
              <Button {...BASIC_BUTTON} label={ShareSheetLabel.SEND} onPress={onSend} disabled={isLinkPreparing} />
              <Button {...BASIC_BUTTON} label={ShareSheetLabel.LATER} kind={ButtonKind.TEXT} onPress={onLater} />
            </View>
          </BottomSheet>
          <View style={getBottomInsetStyle(insets.bottom)} />
        </View>
      </View>
    </Modal>
  );
}
