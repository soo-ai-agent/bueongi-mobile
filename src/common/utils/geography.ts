import type { LatLng } from "../types/types";

const EARTH_RADIUS_METERS: number = 6_371_000;

export function getRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function getMetersBetween(from: LatLng, to: LatLng): number {
  const latGap: number = getRadians(to.lat - from.lat);
  const lngGap: number = getRadians(to.lng - from.lng);
  const fromLat: number = getRadians(from.lat);
  const toLat: number = getRadians(to.lat);

  const latPart: number = Math.sin(latGap / 2) ** 2;
  const lngPart: number = Math.cos(fromLat) * Math.cos(toLat) * Math.sin(lngGap / 2) ** 2;
  const partSum: number = latPart + lngPart;
  const root: number = Math.sqrt(partSum);
  const ratio: number = Math.min(1, root);

  return 2 * EARTH_RADIUS_METERS * Math.asin(ratio);
}
