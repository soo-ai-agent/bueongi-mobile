import type { LatLng } from "./types";

export interface LocationInformation {
  rangeMeters: number;
  speed: number;
}

export interface LocationHandler {
  onLocation: (location: LatLng, information: LocationInformation) => void;
  onError: (error: Error) => void;
}

export type LastLocation = { isKnown: true; position: LatLng } | { isKnown: false };
