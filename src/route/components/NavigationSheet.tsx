import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType, TextStyle, ViewStyle } from "react-native";
import { Button } from "../../common/components/Button";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { Icon } from "../../common/components/Icon";
import { ButtonVariant } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors } from "../../common/lib/theme";
import { ArrivalConfirmMessages, NavigationLabel, NavigationMode, ShareNoticeTone } from "../enums/navigation";
import type { ShareNotice } from "../types/navigation";
import { styles } from "./NavigationSheet.styles";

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
}

const NOTICE_ICON_SIZE: number = 18;
const HANDLE: ReactElement = <View style={styles.handle} />;
const SHARED_DOT: ReactElement = <View style={styles.sharedDot} />;
const WARNING_DOT: ReactElement = <View style={styles.warningDot} />;
const NOTICE_ICONS: Record<ShareNoticeTone, ReactElement> = {
  [ShareNoticeTone.NOT_SHARED]: <Icon name={IconName.ALERT} size={NOTICE_ICON_SIZE} color={colors.textDim} />,
  [ShareNoticeTone.SHARED]: SHARED_DOT,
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
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }: PressableStateCallbackType) => [container, getStyleWhen(pressed, styles.pressed)]}
    >
      <Text style={text}>{label}</Text>
    </Pressable>
  );
}

function getReroutingNotice(shareNotice: ShareNotice, isShared: boolean): ReactElement {
  if (isShared) {
    return (
      <View style={styles.notice}>
        {SHARED_DOT}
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
        label={shareNotice.shareLabel} container={styles.tonalButton} text={styles.tonalText} onPress={onShare}
      />
    );
  }
  return <Button {...BASIC_BUTTON} label={shareNotice.shareLabel} onPress={onShare} />;
}

function getNoticeTextStyle(isShared: boolean): TextStyle {
  if (isShared) {
    return styles.noticeText;
  }
  return styles.noticeTextDim;
}

export function NavigationSheet({
  mode, shareNotice, lastSentText, nearText, bottomInset, onShare, onArrive, onConfirmArrival, onNotYet,
  onBackToRoute, onEmergency
}: Props): ReactElement {
  const arrivedButton: ReactElement = (
    <ToneButton
      label={NavigationLabel.ARRIVED} container={styles.outlineButton} text={styles.outlineText} onPress={onArrive}
    />
  );
  const isShared: boolean = shareNotice.tone !== ShareNoticeTone.NOT_SHARED;
  const noticeTextStyle: TextStyle = getNoticeTextStyle(isShared);

  switch (mode) {
    case NavigationMode.NEAR_DESTINATION:
      return (
        <View style={[styles.nearSheet, { paddingBottom: styles.nearSheet.paddingBottom + bottomInset }]}>
          {HANDLE}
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
              variant={ButtonVariant.SECONDARY}
              onPress={onNotYet}
            />
          </View>
        </View>
      );
    case NavigationMode.REROUTING:
      return (
        <View style={[styles.sheet, { paddingBottom: styles.sheet.paddingBottom + bottomInset }]}>
          {getReroutingNotice(shareNotice, isShared)}
          <ToneButton
            label={NavigationLabel.BACK_TO_ROUTE} container={styles.tonalButton} text={styles.tonalText}
            onPress={onBackToRoute}
          />
          {arrivedButton}
        </View>
      );
    case NavigationMode.WEAK_GPS:
      return (
        <View style={[styles.sheet, { paddingBottom: styles.sheet.paddingBottom + bottomInset }]}>
          <View style={styles.notice}>
            {WARNING_DOT}
            <Text style={styles.noticeText}>{lastSentText}</Text>
          </View>
          <ToneButton
            label={NavigationLabel.EMERGENCY_BUTTON} container={styles.dangerButton} text={styles.dangerText}
            onPress={onEmergency}
          />
          {arrivedButton}
        </View>
      );
    case NavigationMode.GUIDING:
      return (
        <View style={[styles.sheet, { paddingBottom: styles.sheet.paddingBottom + bottomInset }]}>
          <View style={styles.notice}>
            {NOTICE_ICONS[shareNotice.tone]}
            <Text style={noticeTextStyle}>{shareNotice.text}</Text>
          </View>
          {getShareButton(shareNotice, isShared, onShare)}
          {arrivedButton}
        </View>
      );
    default: {
      const unhandled: never = mode;
      return unhandled;
    }
  }
}
