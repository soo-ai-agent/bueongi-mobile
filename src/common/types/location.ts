import type { LatLng } from "./types";

export interface LocationInfo {
  rangeMeters: number;
  speed: number;
}

export interface LocationHandler {
  onLocation: (location: LatLng, info: LocationInfo) => void;
  onError: (error: Error) => void;
}

export type LastLocation = { isKnown: true; position: LatLng } | { isKnown: false };
