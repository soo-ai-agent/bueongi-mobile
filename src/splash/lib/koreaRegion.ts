import type { LatLng } from "../../common/types/types";

interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

const SOUTH_KOREA_BOUNDING_BOX: BoundingBox = { minLat: 33.0, maxLat: 38.7, minLng: 124.5, maxLng: 132.0 };

export function isInKorea(point: LatLng): boolean {
  return (
    SOUTH_KOREA_BOUNDING_BOX.minLat <= point.lat &&
    point.lat <= SOUTH_KOREA_BOUNDING_BOX.maxLat &&
    SOUTH_KOREA_BOUNDING_BOX.minLng <= point.lng &&
    point.lng <= SOUTH_KOREA_BOUNDING_BOX.maxLng
  );
}
