import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Image, Pressable, Share, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";

import { KakaoMapView } from "../../map/components/KakaoMapView";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import { MapMarkerType } from "../../common/enums/map";
import { spacing, useStyles } from "../../common/lib/theme";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { notify } from "../../common/lib/notify";
import { preloadInterstitial, showInterstitial } from "../../common/lib/ads/interstitial";
import { metersBetween, pathLengthMeters, remainingPath, type RemainingPath } from "../../common/utils/geo";
import type { MapMarker } from "../../common/types/map";
import type { LatLng, NavigationStep, RouteMarker, RouteOption } from "../../common/types/types";
import type { RootStackParamList } from "../../common/types/navigationTypes";

import { usePrimaryGuardian } from "../../emergency/hooks/usePrimaryGuardian";
import { usePhoneCall, type PhoneCall } from "../../emergency/hooks/usePhoneCall";
import type { PrimaryGuardian } from "../../emergency/types/emergency";
import { useShareSession } from "../../share/hooks/useShareSession";
import type { ShareRoute } from "../../share/types/share";
import { ShareBannerMessages, ShareResultMessages, ShareStatus } from "../../share/enums/share";

import { EmergencySheet } from "../components/EmergencySheet";
import { Confirm112Modal } from "../components/Confirm112Modal";
import { useNavigationExit } from "../hooks/useNavigationExit";
import { useNavigationGps } from "../hooks/useNavigationGps";
import { useOffRouteReroute } from "../hooks/useOffRouteReroute";
import { useMarkerCard, type MarkerCard } from "../hooks/useMarkerCard";
import { useDeviceDirection } from "../../common/hooks/useDeviceDirection";
import { useEmergencySheet, type EmergencySheetState } from "../hooks/useEmergencySheet";
import { useLateArrivalCard, type LateArrivalCardState } from "../hooks/useLateArrivalCard";
import { useArrivalDetection, type ArrivalDetectionState } from "../hooks/useArrivalDetection";
import { computeRouteRemaining, formatDistanceKo, parseEtaMinutes, sumSteps, type RouteRemaining } from "../lib/routeProgress";
import { toMapMarker } from "../lib/toMapMarker";
import { RouteBannerMessages } from "../enums/navigation";
import { createStyles } from "./NavigationScreen.styles";

const DEFAULT_ETA_MINUTES: number = 24;

type Props = NativeStackScreenProps<RootStackParamList, "Navigation">;

export function NavigationScreen({ navigation, route }: Props) {
  const styles = useStyles(createStyles);
  const { route: initialRoute, origin, destination } = route.params;

  // 1) 경로 — 재탐색(useOffRouteReroute)이 갱신하는 상태와 그 파생값
  const [routeOption, setRouteOption] = useState<RouteOption>(initialRoute);
  const [routeOrigin, setRouteOrigin] = useState<LatLng>(origin);
  const [timeLeft, setTimeLeft] = useState(() => parseEtaMinutes(initialRoute.time, DEFAULT_ETA_MINUTES));
  // timeLeft 는 줄어드는 표시값, initialEtaMinutes 는 공유·늦어짐 판정이 쓰는 고정 기준값
  const [initialEtaMinutes] = useState(() => parseEtaMinutes(initialRoute.time, DEFAULT_ETA_MINUTES));
  const [hasRerouteFailed, setHasRerouteFailed] = useState(false);
  const steps: NavigationStep[] = routeOption.steps;
  const routePath: LatLng[] = routeOption.path;
  const safetySpotMarkers: RouteMarker[] = useMemo(
    () =>
      routeOption.markers.filter((marker) => marker.type !== MapMarkerType.START && marker.type !== MapMarkerType.END),
    [routeOption],
  );
  const progressIndexRef = useRef(0);
  // 재탐색 ↔ GPS 는 서로를 부른다(순환). 선언은 여기, 실제 함수는 2) GPS 가 채운다.
  const resetStepIndexRef = useRef<() => void>(() => {});
  const onOffRouteGeoFix = useOffRouteReroute({
    destination,
    routePath,
    currentType: routeOption.type,
    onRerouted: (next, current) => {
      setHasRerouteFailed(false);
      setRouteOption(next);
      setRouteOrigin(current);
      progressIndexRef.current = 0;
      resetStepIndexRef.current();
      setTimeLeft((previous) => parseEtaMinutes(next.time, previous));
    },
    onRerouteFailed: () => {
      setHasRerouteFailed(true);
    },
  });

  // 2) GPS — 현재 위치·방향·진행 단계
  const { livePosition, currentStepIndex, resetStepIndex } = useNavigationGps({
    initialPosition: origin,
    steps,
    onGeoFix: onOffRouteGeoFix,
  });
  const deviceDirection: number = useDeviceDirection();
  resetStepIndexRef.current = resetStepIndex;

  // 3) 남은 거리·시간·안내 문구 (파생값)
  const stepRemaining = useMemo<RouteRemaining>(
    () => sumSteps(steps.slice(currentStepIndex)),
    [steps, currentStepIndex],
  );
  const displayPath = useMemo<LatLng[]>(() => {
    const remaining: RemainingPath = remainingPath(routePath, livePosition, progressIndexRef.current);
    progressIndexRef.current = remaining.segmentIndex;
    return remaining.points;
  }, [routePath, livePosition]);
  const pathRemainingMeters: number = pathLengthMeters(displayPath);
  const routeTotal = useMemo<RouteRemaining>(() => sumSteps(steps), [steps]);
  const { distanceMeters: remainingDistanceMeters, timeSeconds: remainingTimeSeconds } = computeRouteRemaining(
    pathRemainingMeters,
    stepRemaining,
    routeTotal,
  );
  let distanceText: string = routeOption.dist;
  if (remainingDistanceMeters > 0) {
    distanceText = formatDistanceKo(remainingDistanceMeters);
  }
  let minutesLeft: number = timeLeft;
  if (remainingTimeSeconds > 0) {
    minutesLeft = Math.max(1, Math.round(remainingTimeSeconds / 60));
  }
  const nextStep: NavigationStep | undefined = steps[currentStepIndex + 1] ?? steps[currentStepIndex];
  let guideText: string = "";
  let guideDistanceText: string = "";
  if (nextStep) {
    guideText = nextStep.description.trim();
    guideDistanceText = formatDistanceKo(metersBetween(livePosition, nextStep));
  }
  // 단계 정보가 없는 경로는 1분마다 남은 시간을 줄여 보여 준다.
  useEffect(() => {
    if (steps.length > 0) {
      return;
    }
    const timer: NodeJS.Timeout = setInterval(() => {
      setTimeLeft((previous) => {
        if (previous > 0) {
          return previous - 1;
        }
        return 0;
      });
    }, 60_000);
    return () => clearInterval(timer);
  }, [steps.length]);

  // 4) 지도 마커 (파생값)
  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(() => {
    const markers: MapMarker[] = [
      { lat: routeOrigin.lat, lng: routeOrigin.lng, type: MapMarkerType.START },
      { lat: destination.lat, lng: destination.lng, type: MapMarkerType.END },
      { lat: livePosition.lat, lng: livePosition.lng, type: MapMarkerType.CURRENT_LOCATION },
    ];
    for (const safetySpot of safetySpotMarkers) {
      markers.push(toMapMarker(safetySpot));
    }
    return markers;
  }, [routeOrigin, destination, livePosition, safetySpotMarkers]);

  // 5) 보호자 위치 공유
  const shareRoute: ShareRoute = useMemo<ShareRoute>(
    () => ({
      destination,
      path: routePath,
      safetySpotMarkers,
      type: routeOption.type,
      totalDistanceMeters: routeTotal.distanceMeters,
      totalTimeSeconds: routeTotal.timeSeconds,
    }),
    [destination, routePath, safetySpotMarkers, routeOption.type, routeTotal],
  );
  const { shareUrl, shareStatus, isGuardianWatching, confirmBackgroundSharing, endShareSession } = useShareSession(
    livePosition,
    { remainingMeters: remainingDistanceMeters, remainingSeconds: remainingTimeSeconds },
    initialEtaMinutes,
    shareRoute,
  );
  const handleShareLink = async (): Promise<void> => {
    if (!shareUrl) {
      notify.sharePreparing(ShareResultMessages.LINK_PREPARING);
      return;
    }
    try {
      await Share.share({ message: shareUrl });
    } catch {
      notify.shareFailed(ShareResultMessages.SHEET_FAILED);
      return;
    }
    await confirmBackgroundSharing();
  };

  // 6) 늦어짐 카드·도착 판정
  const { isLateArrivalCardOpen, closeLateArrivalCard, handleLateArrivalNotify }: LateArrivalCardState =
    useLateArrivalCard({ initialEtaMinutes, destinationName: destination.name, shareUrl });
  const { confirmArrived }: ArrivalDetectionState = useArrivalDetection({
    livePosition,
    destination,
    onArrived: () => {
      endShareSession();
      closeLateArrivalCard();
      navigation.replace("Arrived", { destinationName: destination.name });
    },
  });

  // 7) 긴급 도움 (112·보호자 전화)
  const primaryGuardian: PrimaryGuardian = usePrimaryGuardian();
  const { callPhone }: PhoneCall = usePhoneCall();
  const {
    isEmergencyOpen,
    openEmergency,
    closeEmergency,
    is112ConfirmOpen,
    open112Confirm,
    close112Confirm,
    handleCall112,
    handleCallGuardian,
    handleRegisterGuardian,
  }: EmergencySheetState = useEmergencySheet({
    primaryGuardian,
    callPhone,
    goToGuardians: () => navigation.navigate("Guardians"),
  });

  // 8) 길안내 종료·화면 꺼짐 방지·종료 광고
  useEffect(() => {
    void activateKeepAwakeAsync();
    return () => {
      void deactivateKeepAwake();
    };
  }, []);
  useEffect(() => {
    preloadInterstitial();
  }, []);
  const handleExit = useCallback((): void => {
    endShareSession();
    showInterstitial();
    navigation.reset({ index: 0, routes: [{ name: "Home" }] });
  }, [endShareSession, navigation]);
  const { confirmExit } = useNavigationExit(handleExit);

  // 9) 레이아웃 치수
  const insets: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight, measureSheet } = useSheetInset();
  const markerCard: MarkerCard = useMarkerCard();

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
                  style={({ pressed }) => [styles.lateArrivalNotify, pressed && styles.lateArrivalPressed]}
                >
                  <Text style={styles.lateArrivalNotifyText}>↗ 보호자에게 알리기</Text>
                </Pressable>
                <Pressable
                  onPress={closeLateArrivalCard}
                  accessibilityRole="button"
                  accessibilityLabel="알림 닫기"
                  style={({ pressed }) => [styles.lateArrivalClose, pressed && styles.lateArrivalPressed]}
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
          style={({ pressed }) => [styles.emergencyButton, pressed && styles.emergencyPressed]}
        >
          <Text style={styles.emergencyButtonText}>!</Text>
        </Pressable>
        {guideText !== "" && (
          <View style={styles.guideCard}>
            <Text style={styles.guideDistance}>{guideDistanceText}</Text>
            <Text style={styles.guideText} numberOfLines={3} textBreakStrategy="balanced">
              {guideText}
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
              onPress={handleShareLink}
              accessibilityRole="button"
              accessibilityLabel="보호자에게 위치 링크 공유"
              style={({ pressed }) => [styles.shareButton, pressed && styles.pressed]}
            >
              <Text style={styles.shareButtonText}>↗ 공유</Text>
            </Pressable>
            <Pressable
              onPress={confirmArrived}
              accessibilityRole="button"
              style={({ pressed }) => [styles.arriveButton, pressed && styles.pressed]}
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
