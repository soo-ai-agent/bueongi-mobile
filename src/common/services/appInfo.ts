import Constants from "expo-constants";
import { requestAppInfo } from "../api/appInfo";
import { AppInfoLabel, AppInfoOutcome } from "../enums/appInfo";
import type { AppInfo, AppInfoResult } from "../types/appInfo";

// expoConfig 는 임베드 설정이 없는 실행 형태에서 null 이 가능해 빈 문자열로 수렴한다.
export const APP_VERSION: string = Constants.expoConfig?.version ?? "";

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export async function loadAppInfo(signal: AbortSignal): Promise<AppInfoResult> {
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
