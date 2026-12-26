import type { ReactElement } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import type { TextStyle, ViewStyle } from "react-native";
import { Button } from "../../common/components/Button";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { Icon } from "../../common/components/Icon";
import { SheetHandle } from "../../common/components/SheetHandle";
import { ButtonKind } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import { colors, PRESSED_OPACITY } from "../../common/lib/theme";
import { ArrivalConfirmMessages, NavigationLabel, NavigationMode, ShareNoticeTone } from "../enums/navigation";
import type { ShareNotice } from "../types/navigation";
import { getNearSheetStyle, getNoticeTextStyle, getSheetStyle, styles } from "./NavigationSheet.styles";

interface Props {
  mode: NavigationMode;
  shareNotice: ShareNotice;
  lastSentText: string;
  nearText: string;
  bottomInset: number;
  onShare: () => void;
  onArrive: () => void;
  onConfirmArrival: () => void;
  onNotYet: () => void;
  onBackToRoute: () => void;
  onEmergency: () => void;
  onExit: () => void;
}

const NOTICE_ICON_SIZE: number = 18;
const NOTICE_ICONS: Record<ShareNoticeTone, ReactElement> = {
  [ShareNoticeTone.NOT_SHARED]: <Icon name={IconName.ALERT} size={NOTICE_ICON_SIZE} color={colors.textDim} />,
  [ShareNoticeTone.SHARED]: <View style={styles.sharedDot} />,
  [ShareNoticeTone.WATCHED]: <Icon name={IconName.EYE} size={NOTICE_ICON_SIZE} color={colors.successSoft} />,
};

interface ToneButtonProps {
  label: string;
  container: ViewStyle;
  text: TextStyle;
  onPress: () => void;
}

function ToneButton({ label, container, text, onPress }: ToneButtonProps): ReactElement {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      activeOpacity={PRESSED_OPACITY}
      style={container}
    >
      <Text style={text} numberOfLines={1} adjustsFontSizeToFit>{label}</Text>
    </TouchableOpacity>
  );
}

function getReroutingNotice(shareNotice: ShareNotice, isShared: boolean): ReactElement {
  if (isShared) {
    return (
      <View style={styles.notice}>
        <View style={styles.sharedDot} />
        <Text style={styles.noticeText}>{NavigationLabel.REROUTING_SHARE}</Text>
      </View>
    );
  }
  return (
    <View style={styles.notice}>
      {NOTICE_ICONS[ShareNoticeTone.NOT_SHARED]}
      <Text style={styles.noticeTextDim}>{shareNotice.text}</Text>
    </View>
  );
}

function getShareButton(shareNotice: ShareNotice, isShared: boolean, onShare: () => void): ReactElement {
  if (isShared) {
    return (
      <ToneButton
        label={shareNotice.shareLabel} container={styles.softButton} text={styles.softText} onPress={onShare}
      />
    );
  }
  return (
    <ToneButton
      label={shareNotice.shareLabel} container={styles.accentButton} text={styles.accentText} onPress={onShare}
    />
  );
}

export function NavigationSheet({
  mode, shareNotice, lastSentText, nearText, bottomInset, onShare, onArrive, onConfirmArrival, onNotYet,
  onBackToRoute, onEmergency, onExit
}: Props): ReactElement {
  const emergencyButton: ReactElement = (
    <ToneButton
      label={NavigationLabel.EMERGENCY_BUTTON} container={styles.dangerButton} text={styles.dangerText}
      onPress={onEmergency}
    />
  );
  const endButtons: ReactElement = (
    <View style={styles.buttonRow}>
      <ToneButton
        label={NavigationLabel.ARRIVED} container={styles.outlineButton} text={styles.outlineText} onPress={onArrive}
      />
      <ToneButton
        label={NavigationLabel.EXIT} container={styles.outlineButton} text={styles.outlineText} onPress={onExit}
      />
    </View>
  );
  const isShared: boolean = shareNotice.tone !== ShareNoticeTone.NOT_SHARED;
  const noticeTextStyle: TextStyle = getNoticeTextStyle(isShared);

  switch (mode) {
    case NavigationMode.NEAR_DESTINATION:
      return (
        <View style={getNearSheetStyle(bottomInset)}>
          <SheetHandle />
          <View style={styles.nearTexts}>
            <Text style={styles.nearDistance}>{nearText}</Text>
            <Text style={styles.nearTitle} accessibilityRole="header">{ArrivalConfirmMessages.NEAR_TITLE}</Text>
            <Text style={styles.nearBody}>{ArrivalConfirmMessages.NEAR_BODY}</Text>
          </View>
          <View style={styles.actions}>
            <Button {...BASIC_BUTTON} label={ArrivalConfirmMessages.NEAR_CONFIRM} onPress={onConfirmArrival} />
            <Button
              {...BASIC_BUTTON}
              label={ArrivalConfirmMessages.NEAR_CANCEL}
              kind={ButtonKind.SECONDARY}
              onPress={onNotYet}
            />
          </View>
        </View>
      );
    case NavigationMode.REROUTING:
      return (
        <View style={getSheetStyle(bottomInset)}>
          {getReroutingNotice(shareNotice, isShared)}
          <View style={styles.buttonRow}>
            <ToneButton
              label={NavigationLabel.BACK_TO_ROUTE} container={styles.softButton} text={styles.softText}
              onPress={onBackToRoute}
            />
            {emergencyButton}
          </View>
          {endButtons}
        </View>
      );
    case NavigationMode.WEAK_GPS:
      return (
        <View style={getSheetStyle(bottomInset)}>
          <View style={styles.notice}>
            <View style={styles.warningDot} />
            <Text style={styles.noticeText}>{lastSentText}</Text>
          </View>
          <View style={styles.buttonRow}>{emergencyButton}</View>
          {endButtons}
        </View>
      );
    case NavigationMode.GUIDING:
      return (
        <View style={getSheetStyle(bottomInset)}>
          <View style={styles.notice}>
            {NOTICE_ICONS[shareNotice.tone]}
            <Text style={noticeTextStyle}>{shareNotice.text}</Text>
          </View>
          <View style={styles.buttonRow}>
            {getShareButton(shareNotice, isShared, onShare)}
            {emergencyButton}
          </View>
          {endButtons}
        </View>
      );
    default: {
      const missed: never = mode;
      return missed;
    }
  }
}
