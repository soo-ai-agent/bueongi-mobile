import { useMemo } from "react";
import type { UserLocation } from "../../common/types/types";
import { homeMapOf, type HomeMap } from "../services/homeMap";

export function useHomeMap(userLocation: UserLocation): HomeMap {
  return useMemo<HomeMap>(() => homeMapOf(userLocation), [userLocation]);
}
