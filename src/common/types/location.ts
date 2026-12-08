import type { LatLng } from "./types";

export interface LocationInfo {
  accuracy: number;
  speed: number;
}

export interface LocationHandler {
  onFix: (location: LatLng, info: LocationInfo) => void;
  onError: (error: Error) => void;
}

export type LastLocation = { isKnown: true; position: LatLng } | { isKnown: false };
