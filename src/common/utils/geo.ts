import type { LatLng } from "../types/types";
const EARTH_RADIUS_METERS: number = 6_371_000;

export function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}
export function metersBetween(a: LatLng, b: LatLng): number {
  const latDelta: number = toRadians(b.lat - a.lat);
  const lngDelta: number = toRadians(b.lng - a.lng);
  const latA: number = toRadians(a.lat);
  const latB: number = toRadians(b.lat);
  const haversine: number = Math.sin(latDelta / 2) ** 2 + Math.cos(latA) * Math.cos(latB) * Math.sin(lngDelta / 2) ** 2;
  const root: number = Math.sqrt(haversine);
  const ratio: number = Math.min(1, root);
  return 2 * EARTH_RADIUS_METERS * Math.asin(ratio);
}
