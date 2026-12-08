import type { LatLng } from "../types/types";

const EARTH_RADIUS_METERS: number = 6_371_000;

export function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function metersBetween(from: LatLng, to: LatLng): number {
  const latDelta: number = toRadians(to.lat - from.lat);
  const lngDelta: number = toRadians(to.lng - from.lng);
  const fromLat: number = toRadians(from.lat);
  const toLat: number = toRadians(to.lat);

  const latPart: number = Math.sin(latDelta / 2) ** 2;
  const lngPart: number = Math.cos(fromLat) * Math.cos(toLat) * Math.sin(lngDelta / 2) ** 2;
  const haversine: number = latPart + lngPart;
  const root: number = Math.sqrt(haversine);
  const ratio: number = Math.min(1, root);

  return 2 * EARTH_RADIUS_METERS * Math.asin(ratio);
}
