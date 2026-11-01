import type { MapMarkerType } from "../../common/enums/map";
import type { RouteType } from "../../common/enums/route";
import type { LatLng } from "../../common/types/types";
import type { ShareExpiresHours } from "../enums/share";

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

export interface CreateShareRequestDto {
  expires_in_hours: ShareExpiresHours;
  /** 0 이하면 키 생략 — 요청 와이어 규격. */
  eta_seconds?: number;
}

export interface UpdateShareLocationRequestDto {
  lat: number;
  lng: number;
  owner_secret: string;
  /** 0 이하면 키 생략 — 요청 와이어 규격. */
  remaining_meters?: number;
  /** 0 이하면 키 생략 — 요청 와이어 규격. */
  remaining_seconds?: number;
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

export interface ShareWatchingResponseDto {
  watching: boolean;
}
