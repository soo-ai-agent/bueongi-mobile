import type { ReactElement } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType, ViewStyle } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { KakaoMapView } from "../../map/components/KakaoMapView";
import { BASIC_MAP } from "../../map/enums/basicMap";
import type { MapRoutePlace } from "../../map/types/map";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import type { SheetInset } from "../../common/hooks/useSheetInset";
import { useDeviceDirection } from "../../common/hooks/useDeviceDirection";
import { ConfirmSheet } from "../../common/components/ConfirmSheet";
import { Icon } from "../../common/components/Icon";
import { OwlSprite } from "../../common/components/OwlSprite";
import { ButtonKind } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import { OriginSource } from "../../common/enums/route";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors, getSpacing } from "../../common/lib/theme";
import type { LocationInfo } from "../../common/types/location";
import type { ArrivalStats, RootStackParamList, SelectedRouteParams } from "../../common/types/navigationTypes";
import type { LatLng } from "../../common/types/types";
import { ShareSheet } from "../../share/components/ShareSheet";
import { useBackgroundShareNotice } from "../../share/hooks/useBackgroundShareNotice";
import type { BackgroundShareNotice } from "../../share/hooks/useBackgroundShareNotice";
import { useShareTracking } from "../../share/hooks/useShareTracking";
import { useGuardianWatching } from "../../share/hooks/useGuardianWatching";
import { useShareLink } from "../../share/hooks/useShareLink";
import type { ShareLink } from "../../share/hooks/useShareLink";
import { useShareSending } from "../../share/hooks/useShareSending";
import { useShareRouteSend } from "../../share/hooks/useShareRouteSend";
import { BackgroundShareNoticeMessages } from "../../share/enums/share";
import type { ShareStatus } from "../../share/enums/share";
import type { CreateShareResponse, ShareRemaining, ShareRoute } from "../../share/types/share";

import { Confirm112Modal } from "../components/Confirm112Modal";
import { NavigationSheet } from "../components/NavigationSheet";
import { NavigationStatusCard } from "../components/NavigationStatusCard";
import { SafetySpotChips } from "../components/SafetySpotChips";
import { useBackPress } from "../hooks/useBackPress";
import { useCall112 } from "../hooks/useCall112";
import { useKeepScreenAwake } from "../hooks/useKeepScreenAwake";
import { useConfirmOpen } from "../hooks/useConfirmOpen";
import type { ConfirmOpen } from "../hooks/useConfirmOpen";
import { usePassedMsWhile } from "../hooks/usePassedMsWhile";
import { useEndOnce } from "../hooks/useEndOnce";
import { useEarlyAdLoad } from "../hooks/useEarlyAdLoad";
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
import { useMarkerFocus } from "../hooks/useMarkerFocus";
import type { MarkerFocus } from "../hooks/useMarkerFocus";
import { usePositionAddress } from "../hooks/usePositionAddress";
import type { PositionAddress } from "../hooks/usePositionAddress";
import { useMarkerCard } from "../hooks/useMarkerCard";
import type { MarkerCard } from "../hooks/useMarkerCard";
import { useArrive } from "../hooks/useArrive";
import { useNearDestination } from "../hooks/useNearDestination";
import type { NearDestination } from "../hooks/useNearDestination";
import { useNavigationBanners } from "../hooks/useNavigationBanners";
import { getArrivalStats } from "../services/arrivalStats";
import { isGpsWeak, getPassedMinutes, getNavigationMode } from "../services/navigationMode";
import { getSafetySpotChips } from "../services/safetySpotChips";
import { sendShareLink, getShareNotice, getShareRemaining } from "../services/shareLink";
import type { NavigationBanner, SafetySpotChips as SafetySpotChipsData, ShareNotice } from "../types/navigation";
import {
  ArrivalConfirmMessages, BannerTone, NAVIGATION_MAP_LEVEL, NavigationExitMessages, NavigationLabel,
  NavigationMode, getLastSentAgo
} from "../enums/navigation";
import { styles } from "./NavigationScreen.styles";

type Props = NativeStackScreenProps<RootStackParamList, "Navigation">;

const BANNER_ICON_SIZE: number = 22;
const MARKER_CARD_GAP: number = 10;

const BANNER_STYLES: Record<BannerTone, { iconWrap: ViewStyle; iconColor: string }> = {
  [BannerTone.DANGER]: { iconWrap: styles.dangerIcon, iconColor: colors.dangerText },
  [BannerTone.WARNING]: { iconWrap: styles.warningIcon, iconColor: colors.amberLight },
};

const EXIT_ICON: ReactElement = <Icon name={IconName.CLOSE} size={BANNER_ICON_SIZE} color={colors.text} />;
const TOAST_CLOSE_ICON: ReactElement = <Icon name={IconName.CLOSE} size={BANNER_ICON_SIZE} color={colors.textDim} />;

function getOnArrive(isNear: boolean, arrive: () => void, openFarArrivalConfirm: () => void): () => void {
  if (isNear) {
    return arrive;
  }
  return openFarArrivalConfirm;
}

export function NavigationScreen({ navigation, route }: Props): ReactElement {
  const { route: initialRoute, origin, destination }: SelectedRouteParams = route.params;
  const insets: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight, saveSheetHeight }: SheetInset = useSheetInset();
  const { sheetHeight: statusHeight, saveSheetHeight: measureStatus }: SheetInset = useSheetInset();
  const markerCard: MarkerCard = useMarkerCard();
  const deviceDirection: number = useDeviceDirection();
  const { focusedMarkerType, focusOn }: MarkerFocus = useMarkerFocus();
  const { address, saveAddress }: PositionAddress = usePositionAddress();

  const {
    routeOption, routeOrigin, pathProgressIndex, walkedBeforeMeters, hasRerouteFailed, initialEtaMinutes,
    countdownMinutes, startedAtMs, isRerouting, moveToNewRoute, startReroute, stopReroute, failReroute,
    clearRerouteFailure, moveProgress
  }: NavigationRoute = useNavigationRoute(initialRoute, origin);
  const { rerouteIfOffRoute, stopRerouteRequest }: OffRouteReroute = useOffRouteReroute({
    destination,
    routePath: routeOption.path,
    currentType: routeOption.type,
    onRerouteStarted: startReroute,
    onRerouted: moveToNewRoute,
    onRerouteFailed: failReroute,
    onBackOnRoute: clearRerouteFailure,
  });
  const { isNear, countLocation }: NearDestination = useNearDestination(destination);
  const { livePosition, accuracyMeters }: NavigationGps = useNavigationGps({
    initialPosition: origin,
    onGpsLocation: (current: LatLng, info: LocationInfo) => {
      rerouteIfOffRoute(current, info, pathProgressIndex);
      moveProgress(current);
      countLocation(current);
    },
  });
  const {
    safetySpotMarkers, mapMarkers, displayPath, routeTotal, remaining, remainingDisplay, walkedMeters,
    passedSafetySpotCount
  }: RouteProgress = useRouteProgress({
    routeOption,
    routeOrigin,
    destination,
    livePosition,
    pathProgressIndex,
    walkedBeforeMeters,
    countdownMinutes,
  });
  const chips: SafetySpotChipsData = getSafetySpotChips(safetySpotMarkers, routeOption.scoreDetail.unscoredItems);

  const {
    link, isShareActive, shareUrl, startAgainWhenExpired, stopAfterRejection, endShare
  }: ShareLink = useShareLink(initialEtaMinutes);
  const shareRemaining: ShareRemaining = getShareRemaining(remaining);
  const shareStatus: ShareStatus = useShareSending(
    link, livePosition, shareRemaining,
    (dead: CreateShareResponse) => void startAgainWhenExpired(dead), stopAfterRejection,
  );
  const isGuardianWatching: boolean = useGuardianWatching(link);
  const {
    isBackgroundNoticeOpen, askBackgroundSharing, allowBackgroundSharing, denyBackgroundSharing
  }: BackgroundShareNotice = useBackgroundShareNotice();
  useShareTracking(isShareActive);
  const shareRoute: ShareRoute = useShareRoute(destination, routeOption, safetySpotMarkers, routeTotal);
  useShareRouteSend(link, shareRoute);
  const shareSheet: ConfirmOpen = useConfirmOpen();
  const sentLink: ConfirmOpen = useConfirmOpen();
  const sendLink = async (): Promise<void> => {
    const hasSent: boolean = await sendShareLink(shareUrl);
    if (!hasSent) {
      return;
    }
    shareSheet.close();
    sentLink.open();
    await askBackgroundSharing();
  };

  const endOnce: EndOnce = useEndOnce(endShare);
  const farArrivalConfirm: ConfirmOpen = useConfirmOpen();
  const nearQuestionClosed: ConfirmOpen = useConfirmOpen();
  const showArrived = (): void => {
    const now: number = Date.now();
    const stats: ArrivalStats = getArrivalStats(startedAtMs, now, walkedMeters, passedSafetySpotCount);
    navigation.replace("Arrived", stats);
  };
  const arrive: () => void = useArrive(endOnce, showArrived);
  const endFromFar = (): void => {
    farArrivalConfirm.close();
    arrive();
  };
  const banners: NavigationBanner[] = useNavigationBanners(shareStatus, hasRerouteFailed);
  const shareNotice: ShareNotice = getShareNotice(shareStatus, sentLink.isOpen, isGuardianWatching);
  const isNearQuestionOpen: boolean = isNear && !nearQuestionClosed.isOpen;
  const mode: NavigationMode = getNavigationMode({ isNearQuestionOpen, isRerouting, accuracyMeters });
  const isGuiding: boolean = mode === NavigationMode.GUIDING;
  const isWeakGps: boolean = isGpsWeak(accuracyMeters);
  const weakGpsMs: number = usePassedMsWhile(isWeakGps);
  const weakGpsMinutes: number = getPassedMinutes(weakGpsMs);
  const watchingToastClosed: ConfirmOpen = useConfirmOpen();
  const isWatchingToastOpen: boolean =
    isGuardianWatching && !markerCard.isOpen && !watchingToastClosed.isOpen && isGuiding;

  const call112: () => Promise<void> = useCall112();
  const emergencyConfirm: ConfirmOpen = useConfirmOpen();
  const closeAndCall112 = (): void => {
    emergencyConfirm.close();
    void call112();
  };

  useKeepScreenAwake();
  const exitConfirm: ConfirmOpen = useConfirmOpen();
  useEarlyAdLoad();
  useBackPress(exitConfirm.open);
  const goHome = (): void => {
    navigation.reset({ index: 0, routes: [{ name: "Home" }] });
  };
  const { exit }: NavigationExit = useNavigationExit(endOnce, goHome);
  const closeAndExit = (): void => {
    exitConfirm.close();
    exit();
  };
  const goBackToRoute = (): void => {
    stopRerouteRequest();
    stopReroute();
  };
  const findRouteToMarker = (place: MapRoutePlace): void => {
    endOnce(() => navigation.replace("RouteComparison", {
      destination: place,
      origin: { source: OriginSource.GPS, position: livePosition },
    }));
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
  const onArrive: () => void = getOnArrive(isNear, arrive, farArrivalConfirm.open);

  return (
    <View style={styles.root}>
      <KakaoMapView
        {...BASIC_MAP}
        center={livePosition}
        level={NAVIGATION_MAP_LEVEL}
        markers={mapMarkers}
        path={displayPath}
        isCurrentLocationMoving
        shouldShowHeadingIndicator
        deviceDirection={deviceDirection}
        shouldShowLocationControls
        locationControlsBottomInset={sheetHeight + getSpacing(3)}
        markerCardTopInset={insets.top + statusHeight + getSpacing(2)}
        markerCardBottomInset={sheetHeight + MARKER_CARD_GAP}
        onMarkerCardHeightChange={markerCard.saveHeight}
        onRouteToMarker={findRouteToMarker}
        focusedMarkerType={focusedMarkerType}
        isPositionAddressEnabled
        onPositionAddress={saveAddress}
        style={styles.map}
      />
      <SafeAreaView pointerEvents="box-none" style={styles.topSafe} edges={["top"]}>
        <View pointerEvents="box-none" onLayout={measureStatus} style={styles.statusWrap}>
          <View style={styles.statusInset}>
            <NavigationStatusCard mode={mode} remainingDisplay={remainingDisplay} onEmergency={emergencyConfirm.open} />
          </View>
          {isGuiding ? <SafetySpotChips data={chips} onPressChip={focusOn} /> : <></>}
        </View>

        <View pointerEvents="box-none" style={styles.notices}>
          <Pressable
            onPress={exitConfirm.open}
            accessibilityRole="button"
            accessibilityLabel={NavigationLabel.EXIT}
            style={({ pressed }: PressableStateCallbackType) => [
              styles.exitButton,
              getStyleWhen(pressed, styles.pressed),
            ]}
          >
            {EXIT_ICON}
          </Pressable>
          {bannerViews}
        </View>
      </SafeAreaView>
      <View pointerEvents="box-none" style={styles.bottomSafe} onLayout={saveSheetHeight}>
        {isWatchingToastOpen ? (
          <View style={styles.watchingToast} accessibilityRole="alert">
            <OwlSprite style={styles.watchingOwl} active />
            <View style={styles.watchingTexts}>
              <Text style={styles.watchingTitle}>{NavigationLabel.GUARDIAN_WATCHING}</Text>
              <Text style={styles.watchingDescription}>{NavigationLabel.GUARDIAN_WATCHING_DESCRIPTION}</Text>
            </View>
            <Pressable
              onPress={watchingToastClosed.open}
              accessibilityRole="button"
              accessibilityLabel={NavigationLabel.WATCHING_CLOSE}
              style={({ pressed }: PressableStateCallbackType) => [
                styles.watchingClose, getStyleWhen(pressed, styles.pressed)
              ]}
            >
              {TOAST_CLOSE_ICON}
            </Pressable>
          </View>
        ) : (
          <></>
        )}
        <NavigationSheet
          mode={mode} shareNotice={shareNotice} lastSentText={getLastSentAgo(weakGpsMinutes)}
          nearText={remainingDisplay.nearText} bottomInset={insets.bottom} onShare={shareSheet.open}
          onArrive={onArrive} onConfirmArrival={arrive}
          onNotYet={nearQuestionClosed.open} onBackToRoute={goBackToRoute} onEmergency={emergencyConfirm.open}
        />
      </View>

      <ShareSheet visible={shareSheet.isOpen} shareUrl={shareUrl} onSend={sendLink} onLater={shareSheet.close} />
      <Confirm112Modal
        visible={emergencyConfirm.isOpen} isSharing={isShareActive} address={address}
        awayText={remainingDisplay.awayText} onCancel={emergencyConfirm.close} onCall={closeAndCall112}
      />
      <ConfirmSheet
        visible={farArrivalConfirm.isOpen}
        title={remainingDisplay.farArrivalTitle}
        body={ArrivalConfirmMessages.FAR_BODY}
        primaryText={ArrivalConfirmMessages.FAR_STAY}
        secondaryText={ArrivalConfirmMessages.FAR_END}
        primaryKind={ButtonKind.ACCENT}
        onPrimary={farArrivalConfirm.close}
        onSecondary={endFromFar}
        onClose={farArrivalConfirm.close}
      />
      <ConfirmSheet
        visible={isBackgroundNoticeOpen}
        title={BackgroundShareNoticeMessages.TITLE}
        body={BackgroundShareNoticeMessages.BODY}
        primaryText={BackgroundShareNoticeMessages.ACCEPT}
        secondaryText={BackgroundShareNoticeMessages.DECLINE}
        primaryKind={ButtonKind.ACCENT}
        onPrimary={allowBackgroundSharing}
        onSecondary={denyBackgroundSharing}
        onClose={denyBackgroundSharing}
      />
      <ConfirmSheet
        visible={exitConfirm.isOpen}
        title={NavigationExitMessages.TITLE}
        body={NavigationExitMessages.BODY}
        primaryText={NavigationExitMessages.LEAVE}
        secondaryText={NavigationExitMessages.STAY}
        primaryKind={ButtonKind.DANGER}
        onPrimary={closeAndExit}
        onSecondary={exitConfirm.close}
        onClose={exitConfirm.close}
      />
    </View>
  );
}
