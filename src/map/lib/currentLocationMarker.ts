import { MapMarkerType } from "../../common/enums/map";
import type { MapMarker } from "../../common/types/map";

export function isCurrentLocation(marker: MapMarker): boolean {
  return marker.type === MapMarkerType.CURRENT_LOCATION;
}
