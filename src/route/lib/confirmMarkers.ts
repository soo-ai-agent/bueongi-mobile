import { MapMarkerType } from "../../common/enums/map";
import { positionMarker } from "../../common/lib/mapMarker";
import type { MapMarker } from "../../common/types/map";
import type { LatLng } from "../../common/types/types";

export function buildConfirmMarkers(destination: LatLng): MapMarker[] {
  return [positionMarker(MapMarkerType.END, destination)];
}
