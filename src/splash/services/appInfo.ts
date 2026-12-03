import { requestAppInfo, type ServerInfo } from "../api/appInfo";
import { AppInfoStatus, AppUpdateRequirement } from "../enums/appInfo";
import { APP_VERSION, isVersionBefore } from "../lib/appVersion";
import type { AppInfoResult } from "../types/appInfo";

/** 서버의 버전 정보를 불러오고, 내 버전으로 업데이트 필요 여부를 판정합니다. */
export async function getAppInfo(): Promise<AppInfoResult> {
  try {
    const data: ServerInfo = await requestAppInfo();
    return {
      status: AppInfoStatus.SUCCESS,
      serverVersion: data.serverVersion ?? "",
      updateRequirement: judgeUpdateRequirement(data),
      countryCode: data.countryCode ?? "",
    };
  } catch {
    return { status: AppInfoStatus.FAILED };
  }
}

// 판정 규칙은 서버가 내려준 두 기준값이 표현한다 — 긴급 강제 배포도 서버가 min 을 올리는 것으로 끝난다.
function judgeUpdateRequirement(info: ServerInfo): AppUpdateRequirement {
  if (isVersionBefore(APP_VERSION, info.minSupportedAppVersion ?? "")) {
    return AppUpdateRequirement.FORCE;
  }
  if (isVersionBefore(APP_VERSION, info.latestAppVersion ?? "")) {
    return AppUpdateRequirement.RECOMMEND;
  }
  return AppUpdateRequirement.NONE;
}
