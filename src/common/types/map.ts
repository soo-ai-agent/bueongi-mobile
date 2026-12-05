import type { MapMarkerType } from "../enums/map";
import type { LatLng } from "./types";

export interface MapMarker extends LatLng {
  type: MapMarkerType;
  name?: string;
  purpose?: string;
  cameraCount?: number;
  address?: string;
  phone?: string;
}
