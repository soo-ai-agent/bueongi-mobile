import Constants from "expo-constants";
import { requestAppInfo } from "../api/appInfo";
import { AppInfoLabel, AppInfoOutcome } from "../enums/appInfo";
import type { AppInfo, AppInfoResult } from "../types/appInfo";

// 앱 버전 — 빌드에 박힌 값(app.json)이라 네트워크 없이 항상 표시할 수 있다.
// expoConfig 는 임베드 설정이 없는 실행 형태에서 null 이 가능해 빈 문자열로 수렴한다.
export const APP_VERSION: string = Constants.expoConfig?.version ?? "";

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/**
 * 스플래시용 서버 정보 1회 조회. 스플래시가 관문이라 어떤 실패(네트워크·비2xx·형태 이상)든
 * 못 닿음으로 수렴하고, 그때 앱은 안내를 띄운 채 들어가지 않는다.
 */
export async function loadAppInfo(signal: AbortSignal): Promise<AppInfoResult> {
  // 응답 모양을 서버가 보장하지 않는 경계라 unknown 으로 받아 아래에서 좁힌다.
  let payload: unknown;
  try {
    payload = await requestAppInfo(signal);
  } catch {
    return { outcome: AppInfoOutcome.UNREACHABLE };
  }
  if (!payload || typeof payload !== "object") {
    return { outcome: AppInfoOutcome.UNREACHABLE };
  }
  const r = payload as Record<string, unknown>;
  return {
    outcome: AppInfoOutcome.LOADED,
    info: {
      serverVersion: str(r.serverVersion), serverBuiltAt: str(r.serverBuiltAt),
      serverStatus: str(r.serverStatus), frontendVersion: str(r.frontendVersion),
      placeSource: str(r.placeSource), locationStore: str(r.locationStore)
    }
  };
}

/**
 * 스플래시 하단 한 줄("앱 v1.0.0 · 서버 v0.0.1"). 앱 조각은 빌드 내장 버전이라 서버 응답과 무관하게
 * 표시하고, 빈 값 조각은 생략한다. 둘 다 비면 null — 호출부는 줄 자체를 그리지 않는다.
 */
export function formatAppInfoLine(info: AppInfo | null): string | null {
  const parts: string[] = [];
  if (APP_VERSION) {
    parts.push(`${AppInfoLabel.APP} v${APP_VERSION}`);
  }
  if (info && info.serverVersion) {
    parts.push(`${AppInfoLabel.SERVER} v${info.serverVersion}`);
  }
  return parts.length > 0 ? parts.join(" · ") : null;
}
