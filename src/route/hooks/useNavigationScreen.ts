import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Share } from "react-native";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import type { MapMarker } from "../../common/types/map";
import { ArrivalConfirmMessages } from "../enums/navigation";
import { ShareResultMessages, ShareStatus } from "../../share/enums/share";
import { notify } from "../../common/lib/notify";
import { showConfirm } from "../../common/lib/confirmDialog";
import { usePrimaryContact } from "../../emergency/hooks/usePrimaryContact";
import { usePhoneCall, type PhoneCall } from "../../emergency/hooks/usePhoneCall";
import type { EmergencyContact } from "../../emergency/types/emergency";
import { type LatLng, type NativeDestination, type NavStep, type RouteOption } from "../../common/types/types";
import { haversineMeters, pathLengthMeters, remainingPath } from "../../common/utils/geo";
import { computeRouteRemaining, formatDistanceKo, parseEtaMinutes, type RouteRemaining } from "../lib/routeProgress";
import { useOffRouteReroute } from "./useOffRouteReroute";
import { preloadInterstitial, showInterstitial } from "../../common/lib/ads/interstitial";
import { expectedArrivalAt } from "../lib/arrivalCheckIn";
import { useShareSession } from "../../share/hooks/useShareSession";
import type { ShareRoute } from "../../share/types/share";
import { MapMarkerType } from "../../common/enums/map";
import { useNavigationGps } from "./useNavigationGps";
import { useMapPoiCard, type MapPoiCard } from "./useMapPoiCard";

const ARRIVAL_METERS: number = 30;
const ARRIVAL_CONFIRM_SAMPLES: number = 2;

function composeRunningLateMessage(destinationName: string, shareUrl: string): string {
  const where: string = destinationName.trim() || "목적지";
  const text: string = `[부엉이 안심귀가] ${where} 도착 예정 시간이 지났어요. 아직 이동 중이니 위치를 확인해 주세요.`;
  const url = shareUrl.trim();
  return url ? `${text}\n${url}` : text;
}

const EMERGENCY_NUMBER: string = "112";
const NO_CONTACT: EmergencyContact = { id: 0, name: "", phone: "" };

function sumSteps(steps: NavStep[]): RouteRemaining {
  let distanceM: number = 0;
  let timeS: number = 0;
  for (const step of steps) {
    distanceM += step.distanceM;
    timeS += step.timeS;
  }
  return { distanceM, timeS };
}

interface NavigationScreenParams {
  route: RouteOption;
  origin: LatLng;
  destination: NativeDestination;
}

interface NavigationScreenNavigation {
  goToArrived: (destinationName: string) => void;
  goToEmergencyContacts: () => void;
  leave: () => void;
}

interface NavigationScreenState {
  livePosition: LatLng;
  heading: number;
  mapMarkers: MapMarker[];
  displayPath: LatLng[];
  minutesLeft: number;
  distanceText: string;
  guideText: string;
  guideDistanceText: string;
  rerouteFailed: boolean;
  checkInOpen: boolean;
  closeCheckIn: () => void;
  poiCard: MapPoiCard;
  isGuardianWatching: boolean;
  shareStatus: ShareStatus;
  primaryContact: EmergencyContact;
  hasPrimaryContact: boolean;
  emergencyOpen: boolean;
  openEmergency: () => void;
  closeEmergency: () => void;
  is112ConfirmOpen: boolean;
  open112Confirm: () => void;
  close112Confirm: () => void;
  handleExit: () => void;
  confirmArrived: () => void;
  handleCall112: () => Promise<void>;
  handleCallGuardian: () => Promise<void>;
  handleRegisterContact: () => void;
  handleShareLink: () => Promise<void>;
  handleCheckInNotify: () => Promise<void>;
}

export function useNavigationScreen(
  params: NavigationScreenParams,
  navigation: NavigationScreenNavigation,
): NavigationScreenState {
  const { route: initialRoute, origin, destination } = params;
  const [routeOption, setRouteOption] = useState<RouteOption>(initialRoute);
  const [routeOrigin, setRouteOrigin] = useState<LatLng>(origin);
  const [timeLeft, setTimeLeft] = useState(() => parseEtaMinutes(initialRoute.time, 24));
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [is112ConfirmOpen, setIs112ConfirmOpen] = useState(false);
  const firstContact: EmergencyContact | undefined = usePrimaryContact();
  const primaryContact: EmergencyContact = firstContact ?? NO_CONTACT;
  const { callPhone }: PhoneCall = usePhoneCall();
  const poiCard: MapPoiCard = useMapPoiCard();

  const closeCheckIn = (): void => {
    setCheckInOpen(false);
  };

  const openEmergency = (): void => {
    setIs112ConfirmOpen(false);
    setEmergencyOpen(true);
  };

  const closeEmergency = (): void => {
    setEmergencyOpen(false);
    setIs112ConfirmOpen(false);
  };

  const open112Confirm = (): void => {
    setIs112ConfirmOpen(true);
  };

  const close112Confirm = (): void => {
    setIs112ConfirmOpen(false);
  };
  const navStartedAtRef = useRef(Date.now());
  const [initialEtaMin] = useState(() => parseEtaMinutes(initialRoute.time, 24));

  const steps = routeOption.steps;
  const routePath = routeOption.path;
  const safetySpotMarkers = useMemo(
    () =>
      routeOption.markers.filter(
        (marker) => marker.type !== MapMarkerType.START && marker.type !== MapMarkerType.END,
      ),
    [routeOption],
  );
  const arrivedRef = useRef(false);
  const arrivalStreakRef = useRef(0);
  const progressIndexRef = useRef(0);
  const resetStepIndexRef = useRef<() => void>(() => {});
  const [rerouteFailed, setRerouteFailed] = useState(false);
  const onOffRouteGeoFix = useOffRouteReroute({
    destination,
    routePath,
    currentType: routeOption.type,
    onRerouted: (next, current) => {
      setRerouteFailed(false);
      setRouteOption(next);
      setRouteOrigin(current);
      progressIndexRef.current = 0;
      resetStepIndexRef.current();
      setTimeLeft((prev) => parseEtaMinutes(next.time, prev));
    },
    onRerouteFailed: () => {
      setRerouteFailed(true);
    },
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
  const { livePosition, heading, currentStepIdx, resetStepIndex } = useNavigationGps({
    initialPosition: origin, steps, onGeoFix: onOffRouteGeoFix
  });
  resetStepIndexRef.current = resetStepIndex;

  const nextStep = steps[currentStepIdx + 1] ?? steps[currentStepIdx];
  let guideText: string = "";
  let guideDistanceText: string = "";
  if (nextStep) {
    guideText = nextStep.description.trim();
    guideDistanceText = formatDistanceKo(haversineMeters(livePosition, nextStep));
  }

  const stepRemaining = useMemo<RouteRemaining>(
    () => sumSteps(steps.slice(currentStepIdx)),
    [steps, currentStepIdx],
  );
  const remainingPoints = useMemo<LatLng[] | undefined>(() => {
    if (routePath.length < 2) {
      return undefined;
    }
    const remaining = remainingPath(routePath, livePosition, progressIndexRef.current);
    progressIndexRef.current = remaining.segmentIndex;
    return remaining.points;
  }, [routePath, livePosition]);
  const pathRemainingM: number = remainingPoints ? pathLengthMeters(remainingPoints) : 0;
  const routeTotal = useMemo<RouteRemaining>(() => sumSteps(steps), [steps]);
  const { distanceM: remainingDistanceM, timeS: remainingTimeS } = computeRouteRemaining(
    pathRemainingM,
    stepRemaining,
    routeTotal,
  );
  const displayPath: LatLng[] = remainingPoints ?? routePath;
  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(() => {
    const markers: MapMarker[] = [
      { lat: routeOrigin.lat, lng: routeOrigin.lng, type: MapMarkerType.START },
      { lat: destination.lat, lng: destination.lng, type: MapMarkerType.END },
      { lat: livePosition.lat, lng: livePosition.lng, type: MapMarkerType.CURRENT_LOCATION },
    ];
    for (const safetySpot of safetySpotMarkers) {
      markers.push({
        lat: safetySpot.lat, lng: safetySpot.lng, type: safetySpot.type, name: safetySpot.name,
        purpose: safetySpot.purpose, cameraCount: safetySpot.cameraCount,
        address: safetySpot.address, phone: safetySpot.phone
      });
    }
    return markers;
  }, [routeOrigin, destination, livePosition, safetySpotMarkers]);

  const distanceText: string =
    remainingDistanceM > 0 ? formatDistanceKo(remainingDistanceM) : routeOption.dist;
  const minutesLeft: number =
    remainingTimeS > 0 ? Math.max(1, Math.round(remainingTimeS / 60)) : timeLeft;
  const shareRoute: ShareRoute = useMemo<ShareRoute>(
    () => ({
      destination, path: routePath, safetySpotMarkers, type: routeOption.type,
      totalDistanceM: routeTotal.distanceM, totalTimeS: routeTotal.timeS
    }),
    [destination, routePath, safetySpotMarkers, routeOption.type, routeTotal],
  );
  const {
    shareUrl, shareStatus, isGuardianWatching, confirmBackgroundSharing, endShareSession
  } = useShareSession(
    livePosition,
    { remainingM: remainingDistanceM, remainingS: remainingTimeS },
    initialEtaMin,
    shareRoute,
  );

  const handleArrived = useCallback(() => {
    if (arrivedRef.current) {
      return;
    }
    arrivedRef.current = true;
    endShareSession();
    setCheckInOpen(false);
    navigation.goToArrived(destination.name);
  }, [destination.name, endShareSession, navigation]);
  // 도착 판정은 렌더가 아니라 GPS 신호 횟수를 세야 해서, 아래 효과가 handleArrived 변경으로 다시 돌지 않게 ref 로 둔다.
  const handleArrivedRef = useRef(handleArrived);
  handleArrivedRef.current = handleArrived;

  const handleExit = useCallback(() => {
    endShareSession();
    showInterstitial();
    navigation.leave();
  }, [endShareSession, navigation]);

  const confirmArrived = useCallback(() => {
    void showConfirm({
      icon: "🏠",
      title: ArrivalConfirmMessages.TITLE,
      body: ArrivalConfirmMessages.BODY,
      confirmText: ArrivalConfirmMessages.CONFIRM,
      cancelText: ArrivalConfirmMessages.CANCEL,
      destructive: false,
    }).then((confirmed) => {
      if (confirmed) {
        handleArrived();
      }
    });
  }, [handleArrived]);
  useEffect(() => {
    if (arrivedRef.current) {
      return;
    }
    if (haversineMeters(livePosition, destination) > ARRIVAL_METERS) {
      arrivalStreakRef.current = 0;
      return;
    }
    arrivalStreakRef.current += 1;
    if (arrivalStreakRef.current >= ARRIVAL_CONFIRM_SAMPLES) {
      handleArrivedRef.current();
    }
  }, [livePosition, destination]);
  useEffect(() => {
    const target: number = expectedArrivalAt(navStartedAtRef.current, initialEtaMin);
    const delay: number = Math.max(0, target - Date.now());
    const timer: NodeJS.Timeout = setTimeout(() => {
      if (!arrivedRef.current) {
        setCheckInOpen(true);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [initialEtaMin]);
  useEffect(() => {
    if (steps.length > 0) {
      return;
    }
    const timer: NodeJS.Timeout = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 60000);
    return () => clearInterval(timer);
  }, [steps.length]);
  const handleShareLink = async () => {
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
  const handleCall112 = async (): Promise<void> => {
    setIs112ConfirmOpen(false);
    await callPhone(EMERGENCY_NUMBER);
  };
  const handleCallGuardian = async (): Promise<void> => {
    await callPhone(primaryContact.phone);
  };
  const handleRegisterContact = (): void => {
    setEmergencyOpen(false);
    navigation.goToEmergencyContacts();
  };
  const handleCheckInNotify = async () => {
    try {
      await Share.share({ message: composeRunningLateMessage(destination.name, shareUrl) });
    } catch {
      notify.info(ShareResultMessages.NOTIFY_FAILED);
    }
    setCheckInOpen(false);
  };

  return {
    livePosition, heading, mapMarkers, displayPath, minutesLeft, distanceText, guideText,
    guideDistanceText, rerouteFailed, checkInOpen, closeCheckIn, poiCard, isGuardianWatching,
    shareStatus, primaryContact, hasPrimaryContact: firstContact !== undefined, emergencyOpen,
    openEmergency, closeEmergency, is112ConfirmOpen, open112Confirm, close112Confirm, handleExit,
    confirmArrived, handleCall112, handleCallGuardian, handleRegisterContact, handleShareLink,
    handleCheckInNotify
  };
}
