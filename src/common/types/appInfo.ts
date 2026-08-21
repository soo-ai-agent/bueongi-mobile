import type { AppInfoOutcome } from "../enums/appInfo";

/** 서버 정보 조회 결과 — 못 닿으면 앱이 들어가지 않고 스플래시에서 다시 시도한다. */
export type AppInfoResult =
  | { outcome: AppInfoOutcome.LOADED; info: AppInfo }
  | { outcome: AppInfoOutcome.UNREACHABLE };

/** GET /api/app-info 응답 — 백엔드 AppInfoResponse 와 동형(전 필드 non-null String, 미상은 ""). */
export interface AppInfo {
  serverVersion: string; // 빌드 정보 없는 실행(IDE 클래스 빌드)이면 ""
  serverBuiltAt: string; // 위와 같음 — 빌드 정보 없으면 ""
  serverStatus: string;
  frontendVersion: string; // 웹 SPA 배포 버전 — 모바일 표시에는 쓰지 않는다
  placeSource: string;
  locationStore: string;
}
