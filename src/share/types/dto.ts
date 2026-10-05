import type { MapMarkerType } from "../../common/enums/map";
import type { RouteType } from "../../common/enums/route";
import type { LatLng } from "../../common/types/types";

export interface CreateShareResponseDto {
  token: string;
  owner_secret: string;
  share_url: string;
  expires_at: string;
}

export interface ShareRouteMarkerRequestDto {
  type: MapMarkerType;
  lat: number;
  lng: number;
  x: number;
  y: number;
  name: string;
  purpose: string;
  camera_count: number;
  address: string;
  phone: string;
}

export interface SaveShareRouteRequestDto {
  owner_secret: string;
  destination: { name: string; lat: number; lng: number };
  path: LatLng[];
  markers: ShareRouteMarkerRequestDto[];
  total_distance_m: number;
  total_time_s: number;
  type: RouteType;
}

/** 백엔드 공유 조회 직렬화 그대로 — 위치 미보고·잔여 미지정 값은 명시적 null 로 온다. */
export interface ShareWatchingResponseDto {
  watching: boolean;
  lat: number | null;
  lng: number | null;
  updated_at: string | null;
  expired: boolean;
  remaining_m: number | null;
  remaining_s: number | null;
}
