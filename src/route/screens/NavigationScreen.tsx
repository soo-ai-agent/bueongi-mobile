import type { ReactElement } from "react";
import { Image, Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType, TextStyle, ViewStyle } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { KakaoMapView } from "../../map/components/KakaoMapView";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import type { SheetInset } from "../../common/hooks/useSheetInset";
import { useDeviceDirection } from "../../common/hooks/useDeviceDirection";
import { spacing } from "../../common/lib/theme";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import type { RootStackParamList, SelectedRouteParams } from "../../common/types/navigationTypes";
import { usePhoneCall } from "../../emergency/hooks/usePhoneCall";
import type { PhoneCall } from "../../emergency/hooks/usePhoneCall";
import { usePrimaryGuardian } from "../../emergency/hooks/usePrimaryGuardian";
import type { PrimaryGuardian } from "../../emergency/types/emergency";
import { useBackgroundSharing } from "../../share/hooks/useBackgroundSharing";
import type { BackgroundSharing } from "../../share/hooks/useBackgroundSharing";
import { useGuardianWatching } from "../../share/hooks/useGuardianWatching";
import { useShareEnd } from "../../share/hooks/useShareEnd";
import { useShareLink } from "../../share/hooks/useShareLink";
import type { ShareLink } from "../../share/hooks/useShareLink";
import { useShareLocationSending } from "../../share/hooks/useShareLocationSending";
import { useShareRouteRegistration } from "../../share/hooks/useShareRouteRegistration";
import { isShareActive, judgeShareStatus, shareUrlOf } from "../../share/lib/shareStatus";
import type { ShareRoute } from "../../share/types/share";

import { EmergencySheet } from "../components/EmergencySheet";
import { Confirm112Modal } from "../components/Confirm112Modal";
import { useKeepScreenAwake } from "../hooks/useKeepScreenAwake";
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
import { shareLinkOrNotify, shareRemainingOf } from "../services/shareLink";
import type { NavigationBanner } from "../types/navigation";
import { BannerTone, NAVIGATION_MAP_LEVEL, NavigationLabel } from "../enums/navigation";
import { styles } from "./NavigationScreen.styles";

type Props = NativeStackScreenProps<RootStackParamList, "Navigation">;

const BANNER_STYLES: Record<BannerTone, { box: ViewStyle; text: TextStyle }> = {
  [BannerTone.DANGER]: { box: styles.dangerBanner, text: styles.dangerBannerText },
  [BannerTone.WARNING]: { box: styles.warningBanner, text: styles.warningBannerText },
};

export function NavigationScreen({ navigation, route }: Props): ReactElement {
  const { route: initialRoute, origin, destination }: SelectedRouteParams = route.params;
  const insets: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight, measureSheet }: SheetInset = useSheetInset();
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
  const { livePosition }: NavigationGps = useNavigationGps({
    initialPosition: origin,
    onGeoFix: (current, info) => {
      rerouteIfOffRoute(current, info, pathProgressIndex);
      advanceProgress(current);
    },
  });
  const {
    safetySpotMarkers, mapMarkers, displayPath, routeTotal, remaining, minutesLeft, remainingDisplay, guide
  }: RouteProgress = useRouteProgress({
    routeOption, routeOrigin, destination, livePosition, pathProgressIndex, countdownMinutes
  });

  const { link, renewAfterExpiry, stopAfterRejection }: ShareLink = useShareLink(initialEtaMinutes);
  const isSendingDelayed: boolean = useShareLocationSending(
    link, livePosition, shareRemainingOf(remaining),
    (dead) => void renewAfterExpiry(dead), stopAfterRejection,
  );
  const isGuardianWatching: boolean = useGuardianWatching(link);
  const { confirmBackgroundSharing }: BackgroundSharing = useBackgroundSharing(isShareActive(link));
  const shareRoute: ShareRoute = useShareRoute(destination, routeOption, safetySpotMarkers, routeTotal);
  useShareRouteRegistration(link, shareRoute);
  const endShareSession: () => void = useShareEnd(link);
  const shareUrl: string = shareUrlOf(link);
  const shareLink = (): Promise<void> => shareLinkOrNotify(shareUrl, confirmBackgroundSharing);

  const {
    isLateArrivalCardOpen, closeLateArrivalCard, handleLateArrivalNotify
  }: LateArrivalCardState = useLateArrivalCard({
    arrivalDueAtMs, destinationName: destination.name, shareUrl
  });
  const endOnce: EndOnce = useEndOnce(endShareSession);
  const { confirmArrived }: ArrivalDetection = useArrivalDetection({
    livePosition,
    destination,
    endOnce,
    onArrived: () => navigation.replace("Arrived", { destinationName: destination.name }),
  });
  const banners: NavigationBanner[] = useNavigationBanners(judgeShareStatus(link, isSendingDelayed), hasRerouteFailed);

  const primaryGuardian: PrimaryGuardian = usePrimaryGuardian();
  const { callPhone }: PhoneCall = usePhoneCall();
  const {
    guardianAction, isEmergencyOpen, openEmergency, closeEmergency, is112ConfirmOpen, open112Confirm,
    close112Confirm, handleCall112
  }: EmergencySheetState = useEmergencySheet(primaryGuardian, callPhone, () => navigation.navigate("Guardians"));

  useKeepScreenAwake();
  const { confirmExit }: NavigationExit = useNavigationExit(
    endOnce,
    () => navigation.reset({ index: 0, routes: [{ name: "Home" }] }),
  );

  const bannerViews: ReactElement[] = [];
  for (const banner of banners) {
    bannerViews.push(
      <View key={banner.text} style={BANNER_STYLES[banner.tone].box}>
        <Text style={BANNER_STYLES[banner.tone].text}>{banner.text}</Text>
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
        markerCardTopInset={insets.top + spacing(3)}
        onMarkerCardHeightChange={markerCard.changeHeight}
        style={styles.map}
      />
      <SafeAreaView pointerEvents="box-none" style={styles.topSafe} edges={["top"]}>
        {!markerCard.isOpen && (
          <View pointerEvents="box-none" style={styles.topRow}>
            <Pressable
              onPress={confirmExit}
              accessibilityRole="button"
              accessibilityLabel={NavigationLabel.EXIT}
              style={styles.backButton}
            >
              <Text style={styles.backButtonText}>{NavigationLabel.EXIT_ICON}</Text>
            </Pressable>
          </View>
        )}

        <View pointerEvents="box-none" style={markerCard.isOpen && { marginTop: markerCard.height + spacing(5) }}>
          {isGuardianWatching && (
            <View style={styles.watchingBanner}>
              <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.watchingOwl} />
              <Text style={styles.watchingText}>{NavigationLabel.GUARDIAN_WATCHING}</Text>
            </View>
          )}

          {bannerViews}

          {isLateArrivalCardOpen && (
            <View style={styles.lateArrivalCard}>
              <Text style={styles.lateArrivalTitle}>{NavigationLabel.LATE_TITLE}</Text>
              <Text style={styles.lateArrivalDesc}>{NavigationLabel.LATE_DESCRIPTION}</Text>
              <View style={styles.lateArrivalActions}>
                <Pressable
                  onPress={handleLateArrivalNotify}
                  accessibilityRole="button"
                  style={({ pressed }: PressableStateCallbackType) => [
                    styles.lateArrivalNotify, pressed && styles.lateArrivalPressed
                  ]}
                >
                  <Text style={styles.lateArrivalNotifyText}>{NavigationLabel.LATE_NOTIFY}</Text>
                </Pressable>
                <Pressable
                  onPress={closeLateArrivalCard}
                  accessibilityRole="button"
                  accessibilityLabel={NavigationLabel.LATE_CLOSE_LABEL}
                  style={({ pressed }: PressableStateCallbackType) => [
                    styles.lateArrivalClose, pressed && styles.lateArrivalPressed
                  ]}
                >
                  <Text style={styles.lateArrivalCloseText}>{NavigationLabel.LATE_CLOSE}</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </SafeAreaView>
      <View pointerEvents="box-none" style={styles.bottomSafe} onLayout={measureSheet}>
        <Pressable
          onPress={openEmergency}
          accessibilityRole="button"
          accessibilityLabel={NavigationLabel.EMERGENCY}
          style={({ pressed }: PressableStateCallbackType) => [
            styles.emergencyButton, pressed && styles.emergencyPressed
          ]}
        >
          <Text style={styles.emergencyButtonText}>{NavigationLabel.EMERGENCY_ICON}</Text>
        </Pressable>
        {guide.text !== "" && (
          <View style={styles.guideCard}>
            <Text style={styles.guideDistance}>{guide.distanceText}</Text>
            <Text style={styles.guideText} numberOfLines={3} textBreakStrategy="balanced">
              {guide.text}
            </Text>
          </View>
        )}
        <View style={[styles.bottomBar, { paddingBottom: spacing(6) + insets.bottom }]}>
          <View style={styles.remainingRow}>
            {remainingDisplay.isAlmostThere ? (
              <Text style={styles.almost}>{NavigationLabel.ALMOST_THERE}</Text>
            ) : (
              <Text style={styles.minutes}>
                {minutesLeft}
                <Text style={styles.minutesUnit}>{NavigationLabel.MINUTES_UNIT}</Text>
              </Text>
            )}
            <Text style={styles.remainingMeta}>{remainingDisplay.metaText}</Text>
          </View>

          <View style={styles.buttonRow}>
            <Pressable
              onPress={shareLink}
              accessibilityRole="button"
              accessibilityLabel={NavigationLabel.SHARE_LABEL}
              style={({ pressed }: PressableStateCallbackType) => [styles.shareButton, pressed && styles.pressed]}
            >
              <Text style={styles.shareButtonText}>{NavigationLabel.SHARE}</Text>
            </Pressable>
            <Pressable
              onPress={confirmArrived}
              accessibilityRole="button"
              style={({ pressed }: PressableStateCallbackType) => [styles.arriveButton, pressed && styles.pressed]}
            >
              <Text style={styles.arriveButtonText}>{NavigationLabel.ARRIVED}</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <EmergencySheet
        visible={isEmergencyOpen}
        onClose={closeEmergency}
        guardianAction={guardianAction}
        onCall112={open112Confirm}
      />
      <Confirm112Modal visible={is112ConfirmOpen} onCancel={close112Confirm} onCall={handleCall112} />
    </View>
  );
}
