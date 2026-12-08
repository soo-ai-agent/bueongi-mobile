import type { LatLng } from "../../common/types/types";

interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

const SOUTH_KOREA_BOUNDING_BOX: BoundingBox = { minLat: 33.0, maxLat: 38.7, minLng: 124.5, maxLng: 132.0 };
const JAPAN_CORNER_MAX_LAT: number = 34.9;
const JAPAN_CORNER_MIN_LNG: number = 129.0;

export function isInKorea(point: LatLng): boolean {
  const isInJapanCorner: boolean = point.lat < JAPAN_CORNER_MAX_LAT && point.lng > JAPAN_CORNER_MIN_LNG;
  if (isInJapanCorner) {
    return false;
  }
  const isLatInside: boolean =
    SOUTH_KOREA_BOUNDING_BOX.minLat <= point.lat && point.lat <= SOUTH_KOREA_BOUNDING_BOX.maxLat;
  const isLngInside: boolean =
    SOUTH_KOREA_BOUNDING_BOX.minLng <= point.lng && point.lng <= SOUTH_KOREA_BOUNDING_BOX.maxLng;
  return isLatInside && isLngInside;
}
