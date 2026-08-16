import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Linking, Share } from "react-native";
import * as Location from "expo-location";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import type { MapMarker } from "../../../shared/components/KakaoMapView";
import {
  EmergencyResultMessages,
  LocationResultMessages,
  ShareResultMessages,
} from "../../../shared/enums/messages";
import { notify } from "../../../shared/lib/notify";
import { sanitizePhone } from "../../emergency/lib/contactValidation";
import { loadContacts, type EmergencyContact } from "../../../shared/lib/storage";
import { type LatLng, type NativeDestination, type RouteOption } from "../../../shared/types/types";
import { haversineMeters, pathLengthMeters, remainingPath } from "../../../shared/lib/geo";
import { formatDistanceKo, parseEtaMinutes } from "../lib/routeProgress";
import { useOffRouteReroute } from "./useOffRouteReroute";
import { preloadInterstitial } from "../../ads/lib/ads/interstitial";
import { expectedArrivalAt, msUntilCheckIn } from "../lib/arrivalCheckIn";
import { ShareStatus, useShareSession } from "../../share/hooks/useShareSession";
import { MapMarkerType } from "../../../shared/enums/map";

const STEP_ADVANCE_METERS: number = 15;
const ARRIVAL_METERS: number = 30;
const ARRIVAL_CONFIRM_SAMPLES: number = 2;

function composeRunningLateMessage(
  destinationName: string,
  shareUrl: string,
): string {
  const where: string = destinationName.trim() || "목적지";
  const text: string = `[부엉이 안심귀가] ${where} 도착 예정 시간이 지났어요. 아직 이동 중이니 위치를 확인해 주세요.`;
  const url = shareUrl.trim();
  return url ? `${text}\n${url}` : text;
}

const EMERGENCY_NUMBER: string = "112";
const NO_CONTACT: EmergencyContact = { id: 0, name: "", phone: "" };

export interface NavigationScreenParams {
  route: RouteOption;
  origin: LatLng;
  destination: NativeDestination;
}

export interface NavigationScreenNavigation {
  goToArrived: (destinationName: string) => void;
  goToEmergencyContacts: () => void;
}

export interface NavigationScreenState {
  livePosition: LatLng;
  heading: number;
  mapCenter: LatLng;
  mapMarkers: MapMarker[];
  /** 경로 상세 좌표열이 없으면 직선으로 그린다. */
  displayPath: LatLng[] | undefined;
  minutesLeft: number;
  distanceText: string;
  checkInOpen: boolean;
  closeCheckIn: () => void;
  poiCardHeight: number;
  changePoiCardHeight: (height: number) => void;
  isGuardianWatching: boolean;
  shareStatus: ShareStatus;
  primaryContact: EmergencyContact;
  /** 미등록이면 긴급 시트가 '보호자 등록하기'로 바뀐다. */
  hasPrimaryContact: boolean;
  emergencyOpen: boolean;
  openEmergency: () => void;
  closeEmergency: () => void;
  is112ConfirmOpen: boolean;
  open112Confirm: () => void;
  close112Confirm: () => void;
  handleArrived: () => void;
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
  const [livePosition, setLivePosition] = useState<LatLng>(origin);
  const [heading, setHeading] = useState(0);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(() =>
    parseEtaMinutes(initialRoute.time, 24),
  );
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [is112ConfirmOpen, setIs112ConfirmOpen] = useState(false);
  const [primaryContact, setPrimaryContact] =
    useState<EmergencyContact>(NO_CONTACT);
  // 시설 팝업(WebView)의 실측 높이 — 열려 있는 동안 상단 배너들을 그 아래로 밀어 겹침을 막는다.
  const [poiCardHeight, setPoiCardHeight] = useState(0);

  const closeCheckIn = (): void => {
    setCheckInOpen(false);
  };

  const changePoiCardHeight = (height: number): void => {
    setPoiCardHeight(height);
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
  const [initialEtaMin] = useState(() =>
    parseEtaMinutes(initialRoute.time, 24),
  );

  const destinationPoint: LatLng = useMemo<LatLng>(
    () => ({ lat: destination.lat, lng: destination.lng }),
    [destination],
  );
  const steps = routeOption.steps;
  const routePath = routeOption.path;
  const safetySpotMarkers = useMemo(
    () =>
      routeOption.markers.filter(
        (marker) =>
          marker.type !== MapMarkerType.START &&
          marker.type !== MapMarkerType.END,
      ),
    [routeOption],
  );
  const stepRemaining = useMemo(
    () =>
      steps.slice(currentStepIdx).reduce(
        (acc, s) => ({
          dist: acc.dist + s.distanceM,
          time: acc.time + s.timeS,
        }),
        { dist: 0, time: 0 },
      ),
    [steps, currentStepIdx],
  );
  const pathRemainingM = useMemo(
    () =>
      routePath && routePath.length >= 2 && livePosition
        ? pathLengthMeters(remainingPath(routePath, livePosition))
        : 0,
    [routePath, livePosition],
  );
  const remainingDistanceM =
    stepRemaining.dist > 0 ? stepRemaining.dist : pathRemainingM;
  const remainingTimeS = stepRemaining.time;
  const displayPath = useMemo(
    () =>
      routePath && routePath.length >= 2 && livePosition
        ? remainingPath(routePath, livePosition)
        : routePath,
    [routePath, livePosition],
  );
  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(() => {
    const markers: MapMarker[] = [
      {
        lat: routeOrigin.lat,
        lng: routeOrigin.lng,
        type: MapMarkerType.START,
      },
      {
        lat: destination.lat,
        lng: destination.lng,
        type: MapMarkerType.END,
      },
    ];
    if (livePosition) {
      markers.push({
        lat: livePosition.lat,
        lng: livePosition.lng,
        type: MapMarkerType.CURRENT_LOCATION,
      });
    }
    for (const safetySpot of safetySpotMarkers) {
      markers.push({
        lat: safetySpot.lat,
        lng: safetySpot.lng,
        type: safetySpot.type,
        name: safetySpot.name,
        purpose: safetySpot.purpose,
        cameraCount: safetySpot.cameraCount,
        address: safetySpot.address,
        phone: safetySpot.phone,
      });
    }
    return markers;
  }, [routeOrigin, destination, livePosition, safetySpotMarkers]);

  const mapCenter: LatLng = livePosition ?? routeOrigin ?? destinationPoint;
  const distanceText: string =
    remainingDistanceM > 0
      ? formatDistanceKo(remainingDistanceM)
      : routeOption.dist;
  const minutesLeft: number =
    remainingTimeS > 0
      ? Math.max(1, Math.round(remainingTimeS / 60))
      : timeLeft;
  const { shareUrl, shareStatus, isGuardianWatching, endShareSession } =
    useShareSession(
      livePosition,
      remainingDistanceM,
      remainingTimeS,
      initialEtaMin,
    );
  const stepsRef = useRef(steps);
  useEffect(() => {
    stepsRef.current = steps;
  }, [steps]);
  const arrivedRef = useRef(false);
  const arrivalStreakRef = useRef(0);
  const onOffRouteGeoFix = useOffRouteReroute({
    isTripActive: true,
    destination,
    routePath,
    currentType: routeOption.type,
    onRerouted: (next, current) => {
      setRouteOption(next);
      setRouteOrigin(current);
      setCurrentStepIdx(0);
      setTimeLeft((prev) => parseEtaMinutes(next.time, prev));
    },
    onRerouteFailed: () => {
      console.warn("[길안내] 경로 재탐색 실패 — 기존 경로 유지");
    },
  });
  const handleArrived = useCallback(() => {
    if (arrivedRef.current) {
      return;
    }
    arrivedRef.current = true;
    endShareSession();
    setCheckInOpen(false);
    navigation.goToArrived(destination.name);
  }, [destination.name, endShareSession, navigation]);
  useEffect(() => {
    void activateKeepAwakeAsync();
    return () => {
      void deactivateKeepAwake();
    };
  }, []);
  useEffect(() => {
    preloadInterstitial();
  }, []);
  useEffect(() => {
    let active: boolean = true;
    void loadContacts().then((contacts) => {
      if (active && contacts.length > 0) {
        setPrimaryContact(contacts[0]);
      }
    });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    let subscription: Location.LocationSubscription | undefined;
    let headingSubscription: Location.LocationSubscription | undefined;
    let cancelled: boolean = false;
    const start = async () => {
      let permission: Location.LocationPermissionResponse;
      try {
        permission = await Location.requestForegroundPermissionsAsync();
      } catch {
        notify.locationError(LocationResultMessages.PERMISSION_CHECK_FAILED);
        return;
      }
      if (permission.status !== Location.PermissionStatus.GRANTED) {
        notify.locationPermission(LocationResultMessages.PERMISSION_REQUIRED);
        return;
      }
      try {
        [subscription, headingSubscription] = await Promise.all([
          Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.Balanced,
              timeInterval: 3000,
              distanceInterval: 5,
            },
            (position) => {
              const current = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
              };
              setLivePosition((prev) =>
                prev && prev.lat === current.lat && prev.lng === current.lng
                  ? prev
                  : current,
              );
              onOffRouteGeoFix(current);
              setCurrentStepIdx((prev) => {
                const stepList = stepsRef.current;
                if (stepList.length === 0 || prev >= stepList.length - 1) {
                  return prev;
                }
                const nextStep = stepList[prev + 1];
                const distance: number = haversineMeters(current, {
                  lat: nextStep.lat,
                  lng: nextStep.lng,
                });
                return distance < STEP_ADVANCE_METERS
                  ? Math.min(prev + 1, stepList.length - 1)
                  : prev;
              });
            },
          ),
          Location.watchHeadingAsync((result) => {
            const nextHeading =
              result.trueHeading >= 0 ? result.trueHeading : result.magHeading;
            setHeading(nextHeading);
          }),
        ]);
      } catch {
        notify.locationError(LocationResultMessages.TRACKING_FAILED);
        return;
      }
      if (cancelled) {
        subscription.remove();
        headingSubscription.remove();
        subscription = undefined;
        headingSubscription = undefined;
      }
    };
    void start();
    return () => {
      cancelled = true;
      subscription?.remove();
      headingSubscription?.remove();
    };
  }, [onOffRouteGeoFix]);
  useEffect(() => {
    if (!livePosition || arrivedRef.current) {
      return;
    }
    if (haversineMeters(livePosition, destinationPoint) > ARRIVAL_METERS) {
      arrivalStreakRef.current = 0;
      return;
    }
    arrivalStreakRef.current += 1;
    if (arrivalStreakRef.current >= ARRIVAL_CONFIRM_SAMPLES) {
      handleArrived();
    }
  }, [livePosition, destinationPoint, handleArrived]);
  useEffect(() => {
    const target: number = expectedArrivalAt(
      navStartedAtRef.current,
      initialEtaMin,
    );
    const delay: number = Math.max(0, msUntilCheckIn(target, Date.now()));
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
    const url = shareUrl;
    if (!url) {
      notify.sharePreparing(ShareResultMessages.LINK_PREPARING);
      return;
    }
    try {
      await Share.share({ message: url });
    } catch {
      notify.shareFailed(ShareResultMessages.SHEET_FAILED);
    }
  };
  const callPhone = async (phone: string): Promise<void> => {
    try {
      await Linking.openURL(`tel:${sanitizePhone(phone)}`);
    } catch {
      notify.callFailed(EmergencyResultMessages.CALL_FAILED);
    }
  };
  // 발신 후에도 시트는 열어 둔다 — 통화 앱에서 돌아왔을 때 바로 다시 도움을 청할 수 있어야 한다.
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
      await Share.share({
        message: composeRunningLateMessage(destination.name, shareUrl),
      });
    } catch {
      notify.info(ShareResultMessages.NOTIFY_FAILED);
    }
    setCheckInOpen(false);
  };


  return {
    livePosition,
    heading,
    mapCenter,
    mapMarkers,
    displayPath,
    minutesLeft,
    distanceText,
    checkInOpen,
    closeCheckIn,
    poiCardHeight,
    changePoiCardHeight,
    isGuardianWatching,
    shareStatus,
    primaryContact,
    hasPrimaryContact: primaryContact.phone.length > 0,
    emergencyOpen,
    openEmergency,
    closeEmergency,
    is112ConfirmOpen,
    open112Confirm,
    close112Confirm,
    handleArrived,
    handleCall112,
    handleCallGuardian,
    handleRegisterContact,
    handleShareLink,
    handleCheckInNotify,
  };
}
