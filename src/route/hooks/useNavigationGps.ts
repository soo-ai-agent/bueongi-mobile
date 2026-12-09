import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { notify } from "../../common/lib/notify";
import { LocationResultMessages } from "../../common/enums/messages";
import { OriginFailureCode } from "../../common/enums/location";
import { CurrentOriginError, getOriginErrorMessage } from "../../common/lib/location";
import { getLastLocation } from "../../common/lib/locationCache";
import type { LastLocation, LocationHandler, LocationInformation } from "../../common/types/location";
import { loadCurrentLocation } from "../../common/lib/locationMeasure";
import { watchLocation } from "../../common/lib/locationWatch";
import type { LatLng } from "../../common/types/types";

interface NavigationGpsParameters {
  initialPosition: LatLng;
  onGpsLocation: (current: LatLng, information: LocationInformation) => void;
}

export interface NavigationGps {
  livePosition: LatLng;
  gpsRangeMeters: number;
}

function showLocationError(error: Error): void {
  const isPermissionDenied: boolean =
    error instanceof CurrentOriginError && error.code === OriginFailureCode.PERMISSION_DENIED;
  if (isPermissionDenied) {
    notify.locationPermission(LocationResultMessages.PERMISSION_REQUIRED);
    return;
  }
  const message: string = getOriginErrorMessage(error);
  notify.locationError(message);
}

/**
 * 안내 중 실시간 위치를 구독합니다. 위치 오류는 한 번만 알립니다.
 *
 * @param parameters 처음 위치와 위치 수신 핸들러
 * @returns 실시간 위치와 정확도(m)
 */
export function useNavigationGps({ initialPosition, onGpsLocation }: NavigationGpsParameters): NavigationGps {
  const [livePosition, setLivePosition] = useState<LatLng>((): LatLng => {
    const last: LastLocation = getLastLocation();
    if (last.isKnown) {
      return last.position;
    }
    return initialPosition;
  });
  const [gpsRangeMeters, setGpsRangeMeters] = useState<number>(0);
  const onGpsLocationRef: RefObject<LocationHandler["onLocation"]> =
    useRef<LocationHandler["onLocation"]>(onGpsLocation);
  const hasWarnedGpsRef: RefObject<boolean> = useRef<boolean>(false);

  useEffect(() => {
    onGpsLocationRef.current = onGpsLocation;
  }, [onGpsLocation]);

  useEffect(() => {
    const showOnce = (error: Error): void => {
      if (hasWarnedGpsRef.current) {
        return;
      }
      hasWarnedGpsRef.current = true;
      showLocationError(error);
    };

    void loadCurrentLocation();

    const stopWatch: () => void = watchLocation({
      onLocation: (current: LatLng, information: LocationInformation) => {
        setLivePosition((previous: LatLng) => {
          const isSamePosition: boolean = previous.lat === current.lat && previous.lng === current.lng;
          if (isSamePosition) {
            return previous;
          }
          return current;
        });
        setGpsRangeMeters(information.rangeMeters);
        onGpsLocationRef.current(current, information);
      },
      onError: showOnce,
    });

    return stopWatch;
  }, []);

  return { livePosition, gpsRangeMeters };
}
