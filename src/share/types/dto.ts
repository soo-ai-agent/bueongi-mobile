export interface CreateShareResponseDto {
  token: string;
  owner_secret: string;
  share_url: string;
  expires_at: string;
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
