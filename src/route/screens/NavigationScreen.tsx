import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType, ViewStyle } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { KakaoMapView } from "../../map/components/KakaoMapView";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import type { SheetInset } from "../../common/hooks/useSheetInset";
import { useDeviceDirection } from "../../common/hooks/useDeviceDirection";
import { Button } from "../../common/components/Button";
import { ConfirmSheet } from "../../common/components/ConfirmSheet";
import { Icon } from "../../common/components/Icon";
import { OwlSprite } from "../../common/components/OwlSprite";
import { ButtonVariant } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import { colors, spacing } from "../../common/lib/theme";
import type { RootStackParamList, SelectedRouteParams } from "../../common/types/navigationTypes";
import { usePhoneCall } from "../../emergency/hooks/usePhoneCall";
import type { PhoneCall } from "../../emergency/hooks/usePhoneCall";
import { usePrimaryGuardian } from "../../emergency/hooks/usePrimaryGuardian";
import type { PrimaryGuardian } from "../../emergency/types/emergency";
import { useBackgroundSharing } from "../../share/hooks/useBackgroundSharing";
import type { BackgroundSharing } from "../../share/hooks/useBackgroundSharing";
import { useGuardianWatching } from "../../share/hooks/useGuardianWatching";
import { useShareLink } from "../../share/hooks/useShareLink";
import type { ShareLink } from "../../share/hooks/useShareLink";
import { useShareLocationSending } from "../../share/hooks/useShareLocationSending";
import { useShareRouteRegistration } from "../../share/hooks/useShareRouteRegistration";
import type { ShareStatus } from "../../share/enums/share";
import { isShareActive, judgeShareStatus, shareUrlOf } from "../../share/lib/shareStatus";
import type { ShareRoute } from "../../share/types/share";

import { EmergencySheet } from "../components/EmergencySheet";
import { Confirm112Modal } from "../components/Confirm112Modal";
import { useKeepScreenAwake } from "../hooks/useKeepScreenAwake";
import { useConfirmOpen } from "../hooks/useConfirmOpen";
import type { ConfirmOpen } from "../hooks/useConfirmOpen";
import { useEndOnce } from "../hooks/useEndOnce";
import type { EndOnce } from "../hooks/useEndOnce";
import { useNavigationExit } from "../hooks/useNavigationExit";
import type { NavigationExit } from "../hooks/useNavigationExit";
import { useRouteProgress } from "../hooks/useRouteProgress";
import type { RouteProgress } from "../hooks/useRouteProgress";
import { useNavigationRoute } from "../hooks/useNavigationRoute";
import type { NavigationRoute } from "../hooks/useNavigationRoute";
import { useNavigationGps } from "../hooks/useNavigationGps";
import type { NavigationGps } from "../hooks/useNavigationGps";
import { useOffRouteReroute } from "../hooks/useOffRouteReroute";
import type { OffRouteReroute } from "../hooks/useOffRouteReroute";
import { useShareRoute } from "../hooks/useShareRoute";
import { useMarkerCard } from "../hooks/useMarkerCard";
import type { MarkerCard } from "../hooks/useMarkerCard";
import { useEmergencySheet } from "../hooks/useEmergencySheet";
import type { EmergencySheetState } from "../hooks/useEmergencySheet";
import { useLateArrivalCard } from "../hooks/useLateArrivalCard";
import type { LateArrivalCardState } from "../hooks/useLateArrivalCard";
import { useArrivalDetection } from "../hooks/useArrivalDetection";
import type { ArrivalDetection } from "../hooks/useArrivalDetection";
import { useNavigationBanners } from "../hooks/useNavigationBanners";
import { shareLinkOrNotify, shareNoticeOf, shareRemainingOf } from "../services/shareLink";
import type { NavigationBanner, ShareNotice } from "../types/navigation";
import {
  ArrivalConfirmMessages, BannerTone, NAVIGATION_MAP_LEVEL, NavigationExitMessages, NavigationLabel
} from "../enums/navigation";
import { styles } from "./NavigationScreen.styles";

type Props = NativeStackScreenProps<RootStackParamList, "Navigation">;

const BANNER_ICON_SIZE: number = 22;
const SMALL_ICON_SIZE: number = 18;

const BANNER_STYLES: Record<BannerTone, { iconWrap: ViewStyle; iconColor: string }> = {
  [BannerTone.DANGER]: { iconWrap: styles.dangerIcon, iconColor: colors.dangerText },
  [BannerTone.WARNING]: { iconWrap: styles.warningIcon, iconColor: colors.amberLight },
};

const EXIT_ICON: ReactElement = <Icon name={IconName.CLOSE} size={BANNER_ICON_SIZE} color={colors.text} />;
const NOT_SHARED_ICON: ReactElement = <Icon name={IconName.INFO} size={SMALL_ICON_SIZE} color={colors.textDim} />;
const LATE_NOTIFY_ICON: ReactElement = (
  <Icon name={IconName.SHARE} size={SMALL_ICON_SIZE} color={colors.primaryInk} />
);
const SHARED_DOT: ReactElement = <View style={styles.sharedDot} />;

export function NavigationScreen({ navigation, route }: Props): ReactElement {
  const { route: initialRoute, origin, destination }: SelectedRouteParams = route.params;
  const insets: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight, measureSheet }: SheetInset = useSheetInset();
  const { sheetHeight: statusHeight, measureSheet: measureStatus }: SheetInset = useSheetInset();
  const markerCard: MarkerCard = useMarkerCard();
  const deviceDirection: number = useDeviceDirection();

  const {
    routeOption, routeOrigin, pathProgressIndex, hasRerouteFailed, initialEtaMinutes, countdownMinutes,
    arrivalDueAtMs, applyReroute, failReroute, clearRerouteFailure, advanceProgress
  }: NavigationRoute = useNavigationRoute(initialRoute, origin);
  const rerouteIfOffRoute: OffRouteReroute = useOffRouteReroute({
    destination, routePath: routeOption.path, currentType: routeOption.type,
    onRerouted: applyReroute, onRerouteFailed: failReroute, onBackOnRoute: clearRerouteFailure,
  });
  const { livePosition, fixCount }: NavigationGps = useNavigationGps({
    initialPosition: origin,
    onGeoFix: (current, info) => {
      rerouteIfOffRoute(current, info, pathProgressIndex);
      advanceProgress(current);
    },
  });
  const {
    safetySpotMarkers, mapMarkers, displayPath, routeTotal, remaining, remainingDisplay, guide
  }: RouteProgress = useRouteProgress({
    routeOption, routeOrigin, destination, livePosition, pathProgressIndex, countdownMinutes
  });

  const { link, renewAfterExpiry, stopAfterRejection, endShare }: ShareLink = useShareLink(initialEtaMinutes);
  const isSendingDelayed: boolean = useShareLocationSending(
    link, livePosition, shareRemainingOf(remaining),
    (dead) => void renewAfterExpiry(dead), stopAfterRejection,
  );
  const isGuardianWatching: boolean = useGuardianWatching(link);
  const { confirmBackgroundSharing }: BackgroundSharing = useBackgroundSharing(isShareActive(link));
  const shareRoute: ShareRoute = useShareRoute(destination, routeOption, safetySpotMarkers, routeTotal);
  useShareRouteRegistration(link, shareRoute);
  const shareUrl: string = shareUrlOf(link);
  const shareLink = (): Promise<void> => shareLinkOrNotify(shareUrl, confirmBackgroundSharing);

  const {
    isLateArrivalCardOpen, closeLateArrivalCard, handleLateArrivalNotify
  }: LateArrivalCardState = useLateArrivalCard({
    arrivalDueAtMs, destinationName: destination.name, shareUrl
  });
  const endOnce: EndOnce = useEndOnce(endShare);
  const arrivalConfirm: ConfirmOpen = useConfirmOpen();
  const { arrive }: ArrivalDetection = useArrivalDetection({
    livePosition,
    fixCount,
    destination,
    endOnce,
    onArrived: () => navigation.replace("Arrived", { destinationName: destination.name }),
  });
  const confirmArrival = (): void => {
    arrivalConfirm.close();
    arrive();
  };
  const shareStatus: ShareStatus = judgeShareStatus(link, isSendingDelayed);
  const banners: NavigationBanner[] = useNavigationBanners(shareStatus, hasRerouteFailed);
  const shareNotice: ShareNotice = shareNoticeOf(shareStatus, isGuardianWatching);

  const primaryGuardian: PrimaryGuardian = usePrimaryGuardian();
  const { callPhone }: PhoneCall = usePhoneCall();
  const {
    guardianAction, isEmergencyOpen, openEmergency, closeEmergency, is112ConfirmOpen, open112Confirm,
    close112Confirm, handleCall112
  }: EmergencySheetState = useEmergencySheet(primaryGuardian, callPhone, () => navigation.navigate("Guardians"));

  useKeepScreenAwake();
  const exitConfirm: ConfirmOpen = useConfirmOpen();
  const { exit }: NavigationExit = useNavigationExit(
    endOnce, () => navigation.reset({ index: 0, routes: [{ name: "Home" }] }), exitConfirm.open,
  );
  const confirmExit = (): void => {
    exitConfirm.close();
    exit();
  };

  const bannerViews: ReactElement[] = [];
  for (const banner of banners) {
    bannerViews.push(
      <View key={banner.text} style={styles.banner}>
        <View style={BANNER_STYLES[banner.tone].iconWrap}>
          <Icon name={IconName.WARNING} size={BANNER_ICON_SIZE} color={BANNER_STYLES[banner.tone].iconColor} />
        </View>
        <Text style={styles.bannerText}>{banner.text}</Text>
      </View>,
    );
  }

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={livePosition}
        level={NAVIGATION_MAP_LEVEL}
        markers={mapMarkers}
        path={displayPath}
        isCurrentLocationMoving
        shouldShowHeadingIndicator
        deviceDirection={deviceDirection}
        shouldShowLocationControls
        locationControlsBottomInset={sheetHeight + spacing(3)}
        markerCardTopInset={insets.top + statusHeight + spacing(2)}
        onMarkerCardHeightChange={markerCard.changeHeight}
        style={styles.map}
      />
      <SafeAreaView pointerEvents="box-none" style={styles.topSafe} edges={["top"]}>
        <View style={styles.statusWrap} onLayout={measureStatus}>
          <View style={styles.statusCard}>
            <View style={styles.statusRow}>
              <OwlSprite style={styles.statusOwl} active />
              <View style={styles.statusTexts}>
                <Text style={styles.statusCaption}>{NavigationLabel.OWL_WITH}</Text>
                <Text style={styles.statusHeadline} numberOfLines={1} adjustsFontSizeToFit>
                  {remainingDisplay.headline}
                </Text>
              </View>
              <Pressable
                onPress={openEmergency}
                accessibilityRole="button"
                accessibilityLabel={NavigationLabel.EMERGENCY}
                style={({ pressed }: PressableStateCallbackType) => [
                  styles.emergencyButton, pressed ? styles.pressed : null
                ]}
              >
                <Text style={styles.emergencyNumber}>{NavigationLabel.EMERGENCY_NUMBER}</Text>
                <Text style={styles.emergencyReport}>{NavigationLabel.EMERGENCY_REPORT}</Text>
              </Pressable>
            </View>
            <View style={styles.statusDivider} />
            <Text style={styles.statusMeta}>{remainingDisplay.metaText}</Text>
          </View>
        </View>

        <View
          pointerEvents="box-none"
          style={[styles.notices, markerCard.isOpen ? { marginTop: markerCard.height + spacing(4) } : null]}
        >
          {markerCard.isOpen ? null : (
            <Pressable
              onPress={exitConfirm.open}
              accessibilityRole="button"
              accessibilityLabel={NavigationLabel.EXIT}
              style={({ pressed }: PressableStateCallbackType) => [styles.exitButton, pressed ? styles.pressed : null]}
            >
              {EXIT_ICON}
            </Pressable>
          )}

          {isGuardianWatching ? (
            <View style={styles.watchingBanner}>
              <OwlSprite style={styles.watchingOwl} active />
              <View style={styles.watchingTexts}>
                <Text style={styles.watchingTitle}>{NavigationLabel.GUARDIAN_WATCHING}</Text>
                <Text style={styles.watchingDesc}>{NavigationLabel.GUARDIAN_WATCHING_DESCRIPTION}</Text>
              </View>
            </View>
          ) : null}

          {bannerViews}

          {isLateArrivalCardOpen ? (
            <View style={styles.lateArrivalCard}>
              <Text style={styles.lateArrivalTitle}>{NavigationLabel.LATE_TITLE}</Text>
              <Text style={styles.lateArrivalDesc}>{NavigationLabel.LATE_DESCRIPTION}</Text>
              <View style={styles.lateArrivalActions}>
                <Pressable
                  onPress={handleLateArrivalNotify}
                  accessibilityRole="button"
                  style={({ pressed }: PressableStateCallbackType) => [
                    styles.lateArrivalNotify, pressed ? styles.pressed : null
                  ]}
                >
                  {LATE_NOTIFY_ICON}
                  <Text style={styles.lateArrivalNotifyText}>{NavigationLabel.LATE_NOTIFY}</Text>
                </Pressable>
                <Pressable
                  onPress={closeLateArrivalCard}
                  accessibilityRole="button"
                  accessibilityLabel={NavigationLabel.LATE_CLOSE_LABEL}
                  style={({ pressed }: PressableStateCallbackType) => [
                    styles.lateArrivalClose, pressed ? styles.pressed : null
                  ]}
                >
                  <Text style={styles.lateArrivalCloseText}>{NavigationLabel.LATE_CLOSE}</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>
      </SafeAreaView>
      <View pointerEvents="box-none" style={styles.bottomSafe} onLayout={measureSheet}>
        {guide.text === "" ? null : (
          <View style={styles.guideCard}>
            <Text style={styles.guideDistance}>{guide.distanceText}</Text>
            <Text style={styles.guideText} numberOfLines={3} textBreakStrategy="balanced">
              {guide.text}
            </Text>
          </View>
        )}
        <View style={[styles.bottomBar, { paddingBottom: spacing(6) + insets.bottom }]}>
          <View style={styles.shareNotice}>
            {shareNotice.isShared ? SHARED_DOT : NOT_SHARED_ICON}
            <Text style={shareNotice.isShared ? styles.sharedText : styles.notSharedText}>{shareNotice.text}</Text>
          </View>
          <Button label={shareNotice.shareLabel} variant={shareNotice.shareVariant} onPress={shareLink} />
          <Button label={NavigationLabel.ARRIVED} variant={ButtonVariant.SECONDARY} onPress={arrivalConfirm.open} />
        </View>
      </View>

      <EmergencySheet
        visible={isEmergencyOpen}
        onClose={closeEmergency}
        guardianAction={guardianAction}
        onCall112={open112Confirm}
      />
      <Confirm112Modal
        visible={is112ConfirmOpen} isSharing={isShareActive(link)} onCancel={close112Confirm} onCall={handleCall112}
      />
      <ConfirmSheet
        visible={arrivalConfirm.isOpen} title={remainingDisplay.arrivalConfirmTitle}
        body={ArrivalConfirmMessages.BODY} primaryText={ArrivalConfirmMessages.CONFIRM}
        secondaryText={ArrivalConfirmMessages.CANCEL} onPrimary={confirmArrival} onSecondary={arrivalConfirm.close}
      />
      <ConfirmSheet
        visible={exitConfirm.isOpen} title={NavigationExitMessages.TITLE} body={NavigationExitMessages.BODY}
        primaryText={NavigationExitMessages.LEAVE} secondaryText={NavigationExitMessages.STAY}
        onPrimary={confirmExit} onSecondary={exitConfirm.close} primaryVariant={ButtonVariant.DANGER}
      />
    </View>
  );
}
