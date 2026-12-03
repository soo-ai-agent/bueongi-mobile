import { requestAppInfo, type ServerInfo } from "../api/appInfo";
import { AppInfoStatus, AppUpdateRequirement } from "../enums/appInfo";
import { APP_VERSION, isVersionBefore } from "../lib/appVersion";
import type { AppInfoResult } from "../types/appInfo";

export async function getAppInfo(): Promise<AppInfoResult> {
  try {
    const data: ServerInfo = await requestAppInfo();
    return {
      status: AppInfoStatus.SUCCESS,
      serverVersion: data.serverVersion ?? "",
      updateRequirement: judgeUpdateRequirement(data),
      ipCountryCode: data.ipCountryCode ?? "",
    };
  } catch {
    return { status: AppInfoStatus.FAILED };
  }
}

function judgeUpdateRequirement(info: ServerInfo): AppUpdateRequirement {
  if (isVersionBefore(APP_VERSION, info.minSupportedAppVersion ?? "")) {
    return AppUpdateRequirement.FORCE;
  }
  if (isVersionBefore(APP_VERSION, info.latestAppVersion ?? "")) {
    return AppUpdateRequirement.RECOMMEND;
  }
  return AppUpdateRequirement.NONE;
}
