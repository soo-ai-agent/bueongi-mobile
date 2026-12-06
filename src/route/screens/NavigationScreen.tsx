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

import { EmergencySheet } from "../components/EmergencySheet";
import { Confirm112Modal } from "../components/Confirm112Modal";
import { useKeepScreenAwake } from "../hooks/useKeepScreenAwake";
import { useEndOnce } from "../hooks/useEndOnce";
import type { EndOnce } from "../hooks/useEndOnce";
import { useNavigationExit } from "../hooks/useNavigationExit";
import type { NavigationExit } from "../hooks/useNavigationExit";
import { useRouteProgress } from "../hooks/useRouteProgress";
import type { RouteProgress } from "../hooks/useRouteProgress";
import { useNavigationShare } from "../hooks/useNavigationShare";
import type { NavigationShare } from "../hooks/useNavigationShare";
import { useMarkerCard } from "../hooks/useMarkerCard";
import type { MarkerCard } from "../hooks/useMarkerCard";
import { useEmergencySheet } from "../hooks/useEmergencySheet";
import type { EmergencySheetState } from "../hooks/useEmergencySheet";
import { useLateArrivalCard } from "../hooks/useLateArrivalCard";
import type { LateArrivalCardState } from "../hooks/useLateArrivalCard";
import { useArrivalDetection } from "../hooks/useArrivalDetection";
import type { ArrivalDetection } from "../hooks/useArrivalDetection";
import { useNavigationBanners } from "../hooks/useNavigationBanners";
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
    routeOption, safetySpotMarkers, mapMarkers, hasRerouteFailed, livePosition, displayPath, routeTotal, remaining,
    initialEtaMinutes, arrivalDueAtMs, minutesLeft, remainingDisplay, guide
  }: RouteProgress = useRouteProgress(initialRoute, origin, destination);

  const {
    shareUrl, shareStatus, isGuardianWatching, endShareSession, shareLink
  }: NavigationShare = useNavigationShare({
    livePosition, destination, routeOption, safetySpotMarkers, routeTotal, remaining, initialEtaMinutes
  });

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
  const banners: NavigationBanner[] = useNavigationBanners(shareStatus, hasRerouteFailed);

  const {
    guardianAction, isEmergencyOpen, openEmergency, closeEmergency, is112ConfirmOpen, open112Confirm,
    close112Confirm, handleCall112
  }: EmergencySheetState = useEmergencySheet(() => navigation.navigate("Guardians"));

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
