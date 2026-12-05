import { useCallback, useEffect } from "react";
import type { ReactElement } from "react";
import { Image, Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";

import { KakaoMapView } from "../../map/components/KakaoMapView";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import type { SheetInset } from "../../common/hooks/useSheetInset";
import { useDeviceDirection } from "../../common/hooks/useDeviceDirection";
import { spacing } from "../../common/lib/theme";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { preloadInterstitial, showInterstitial } from "../../common/lib/ads/interstitial";
import type { RootStackParamList, SelectedRouteParams } from "../../common/types/navigationTypes";

import { usePrimaryGuardian } from "../../emergency/hooks/usePrimaryGuardian";
import { usePhoneCall } from "../../emergency/hooks/usePhoneCall";
import type { PhoneCall } from "../../emergency/hooks/usePhoneCall";
import type { PrimaryGuardian } from "../../emergency/types/emergency";
import { ShareBannerMessages, ShareStatus } from "../../share/enums/share";

import { EmergencySheet } from "../components/EmergencySheet";
import { Confirm112Modal } from "../components/Confirm112Modal";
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
import { RouteBannerMessages } from "../enums/navigation";
import { styles } from "./NavigationScreen.styles";

type Props = NativeStackScreenProps<RootStackParamList, "Navigation">;

export function NavigationScreen({ navigation, route }: Props): ReactElement {
  const { route: initialRoute, origin, destination }: SelectedRouteParams = route.params;
  const insets: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight, measureSheet }: SheetInset = useSheetInset();
  const markerCard: MarkerCard = useMarkerCard();
  const deviceDirection: number = useDeviceDirection();

  const {
    routeOption, safetySpotMarkers, mapMarkers, hasRerouteFailed, livePosition, displayPath, routeTotal, remaining,
    initialEtaMinutes, minutesLeft, distanceText, guide
  }: RouteProgress = useRouteProgress(initialRoute, origin, destination);

  const {
    shareUrl, shareStatus, isGuardianWatching, endShareSession, shareLink
  }: NavigationShare = useNavigationShare({
    livePosition, destination, routeOption, safetySpotMarkers, routeTotal, remaining, initialEtaMinutes
  });

  const {
    isLateArrivalCardOpen, closeLateArrivalCard, handleLateArrivalNotify
  }: LateArrivalCardState = useLateArrivalCard({
    initialEtaMinutes, destinationName: destination.name, shareUrl
  });
  const { confirmArrived }: ArrivalDetection = useArrivalDetection({
    livePosition,
    destination,
    onArrived: () => {
      endShareSession();
      closeLateArrivalCard();
      navigation.replace("Arrived", { destinationName: destination.name });
    },
  });

  const primaryGuardian: PrimaryGuardian = usePrimaryGuardian();
  const { callPhone }: PhoneCall = usePhoneCall();
  const {
    isEmergencyOpen, openEmergency, closeEmergency, is112ConfirmOpen, open112Confirm, close112Confirm, handleCall112,
    handleCallGuardian, handleRegisterGuardian
  }: EmergencySheetState = useEmergencySheet({
    primaryGuardian, callPhone, goToGuardians: () => navigation.navigate("Guardians")
  });

  useEffect(() => {
    void activateKeepAwakeAsync();
    return () => {
      void deactivateKeepAwake();
    };
  }, []);
  useEffect(() => {
    preloadInterstitial();
  }, []);
  const handleExit: () => void = useCallback((): void => {
    endShareSession();
    showInterstitial();
    navigation.reset({ index: 0, routes: [{ name: "Home" }] });
  }, [endShareSession, navigation]);
  const { confirmExit }: NavigationExit = useNavigationExit(handleExit);

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={livePosition}
        level={1}
        markers={mapMarkers}
        path={displayPath}
        currentLocation={livePosition}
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
              accessibilityLabel="길 안내 종료"
              style={styles.backButton}
            >
              <Text style={styles.backButtonText}>‹</Text>
            </Pressable>
          </View>
        )}

        <View pointerEvents="box-none" style={markerCard.isOpen && { marginTop: markerCard.height + spacing(5) }}>
          {isGuardianWatching && (
            <View style={styles.watchingBanner}>
              <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.watchingOwl} />
              <Text style={styles.watchingText}>부엉이 동행 중 · 보호자가 위치를 보고 있어요</Text>
            </View>
          )}

          {shareStatus === ShareStatus.EXPIRED && (
            <View style={styles.shareExpiredBanner}>
              <Text style={styles.shareExpiredText}>{ShareBannerMessages.EXPIRED}</Text>
            </View>
          )}

          {shareStatus === ShareStatus.FAILED && (
            <View style={styles.shareExpiredBanner}>
              <Text style={styles.shareExpiredText}>{ShareBannerMessages.FAILED}</Text>
            </View>
          )}

          {hasRerouteFailed && (
            <View style={styles.shareExpiredBanner}>
              <Text style={styles.shareExpiredText}>{RouteBannerMessages.REROUTE_FAILED}</Text>
            </View>
          )}

          {shareStatus === ShareStatus.DELAYED && (
            <View style={styles.shareDelayedBanner}>
              <Text style={styles.shareDelayedText}>{ShareBannerMessages.DELAYED}</Text>
            </View>
          )}

          {isLateArrivalCardOpen && (
            <View style={styles.lateArrivalCard}>
              <Text style={styles.lateArrivalTitle}>도착 예정 시간이 지났어요</Text>
              <Text style={styles.lateArrivalDesc}>아직 이동 중이라면 보호자에게 상황을 알려 주세요.</Text>
              <View style={styles.lateArrivalActions}>
                <Pressable
                  onPress={handleLateArrivalNotify}
                  accessibilityRole="button"
                  style={({ pressed }: PressableStateCallbackType) => [
                    styles.lateArrivalNotify, pressed && styles.lateArrivalPressed
                  ]}
                >
                  <Text style={styles.lateArrivalNotifyText}>↗ 보호자에게 알리기</Text>
                </Pressable>
                <Pressable
                  onPress={closeLateArrivalCard}
                  accessibilityRole="button"
                  accessibilityLabel="알림 닫기"
                  style={({ pressed }: PressableStateCallbackType) => [
                    styles.lateArrivalClose, pressed && styles.lateArrivalPressed
                  ]}
                >
                  <Text style={styles.lateArrivalCloseText}>닫기</Text>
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
          accessibilityLabel="긴급 도움"
          style={({ pressed }: PressableStateCallbackType) => [
            styles.emergencyButton, pressed && styles.emergencyPressed
          ]}
        >
          <Text style={styles.emergencyButtonText}>!</Text>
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
            {minutesLeft > 0 ? (
              <>
                <Text style={styles.minutes}>
                  {minutesLeft}
                  <Text style={styles.minutesUnit}>분</Text>
                </Text>
                <Text style={styles.remainingMeta}>남음 ({distanceText})</Text>
              </>
            ) : (
              <>
                <Text style={styles.almost}>거의 다 왔어요</Text>
                <Text style={styles.remainingMeta}>({distanceText})</Text>
              </>
            )}
          </View>

          <View style={styles.buttonRow}>
            <Pressable
              onPress={shareLink}
              accessibilityRole="button"
              accessibilityLabel="보호자에게 위치 링크 공유"
              style={({ pressed }: PressableStateCallbackType) => [styles.shareButton, pressed && styles.pressed]}
            >
              <Text style={styles.shareButtonText}>↗ 공유</Text>
            </Pressable>
            <Pressable
              onPress={confirmArrived}
              accessibilityRole="button"
              style={({ pressed }: PressableStateCallbackType) => [styles.arriveButton, pressed && styles.pressed]}
            >
              <Text style={styles.arriveButtonText}>⌂ 도착 완료</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <EmergencySheet
        visible={isEmergencyOpen}
        onClose={closeEmergency}
        primaryGuardian={primaryGuardian}
        onCall112={open112Confirm}
        onCallGuardian={handleCallGuardian}
        onRegisterGuardian={handleRegisterGuardian}
      />
      <Confirm112Modal visible={is112ConfirmOpen} onCancel={close112Confirm} onCall={handleCall112} />
    </View>
  );
}
