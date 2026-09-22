import type { AppInfoOutcome } from "../enums/appInfo";

export type AppInfoResult =
  | { outcome: AppInfoOutcome.LOADED; info: AppInfo }
  | { outcome: AppInfoOutcome.UNREACHABLE };

/** GET /api/app-info 응답 — 백엔드 AppInfoResponse 와 동형(전 필드 non-null String, 미상은 ""). */
export interface AppInfo {
  serverVersion: string;
  serverBuiltAt: string;
  serverStatus: string;
  frontendVersion: string;
  placeSource: string;
  locationStore: string;
}
