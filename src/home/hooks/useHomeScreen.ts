import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import * as Location from "expo-location";
import type { LatLng } from "../../common/types/types";
import type { SavedPlaceSlot } from "../../place/types/place";
import { useSavedPlaceShortcuts, type SavedPlaceShortcuts } from "../../place/hooks/useSavedPlaceShortcuts";
import type { RouteComparisonParams } from "../../common/types/navigationTypes";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { notify } from "../../common/lib/notify";
import { LocationResultMessages } from "../../common/enums/messages";
import { getOriginErrorMessage } from "../../common/lib/location";
import { useDoubleBackExit } from "./useDoubleBackExit";

const DEFAULT_MAP_CENTER: LatLng = { lat: 37.5665, lng: 126.978 };
const NO_FIX_TIMEOUT_MS: number = 12_000;

export interface HomeScreenState {
  here: LatLng;
  hasCurrentLocation: boolean;
  heading: number;
  isMoving: boolean;
  shortcuts: SavedPlaceSlot[];
  selectShortcut: (shortcut: SavedPlaceSlot) => Promise<void>;
}

let homeLocationFailureNotified = false;

export function useHomeScreen(goToRouteComparison: (params: RouteComparisonParams) => void): HomeScreenState {
  useDoubleBackExit();
  const { position, isMoving, error } = useUserLocation();
  const [heading, setHeading] = useState(0);
  const { shortcuts, selectShortcut }: SavedPlaceShortcuts = useSavedPlaceShortcuts((place) =>
    goToRouteComparison({ destination: place, ...(position ? { manualOrigin: position } : {}) }),
  );

  useEffect(() => {
    if (error && !homeLocationFailureNotified) {
      homeLocationFailureNotified = true;
      notify.locationError(getOriginErrorMessage(error));
    }
  }, [error]);

  useEffect(() => {
    if (position || homeLocationFailureNotified) {
      return;
    }
    const watchdog = setTimeout(() => {
      if (!homeLocationFailureNotified) {
        homeLocationFailureNotified = true;
        notify.locationError(LocationResultMessages.TRACKING_FAILED);
      }
    }, NO_FIX_TIMEOUT_MS);
    return () => clearTimeout(watchdog);
  }, [position]);

  useFocusEffect(
    useCallback(() => {
      let active: boolean = true;
      let headingSubscription: Location.LocationSubscription | false = false;
      void Location.watchHeadingAsync((result) => {
        setHeading(result.trueHeading >= 0 ? result.trueHeading : result.magHeading);
      })
        .then((subscription) => {
          if (active) {
            headingSubscription = subscription;
            return;
          }
          subscription.remove();
        })
        .catch(() => {});
      return () => {
        active = false;
        if (headingSubscription) {
          headingSubscription.remove();
        }
      };
    }, []),
  );

  return {
    here: position ?? DEFAULT_MAP_CENTER, hasCurrentLocation: position !== undefined, heading,
    isMoving, shortcuts, selectShortcut
  };
}
