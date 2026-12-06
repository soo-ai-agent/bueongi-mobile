import { requestAppInfo } from "../api/appInfo";
import { AppInfoStatus, AppUpdateRequirement } from "../enums/appInfo";
import { APP_VERSION, isVersionBefore } from "../lib/appVersion";
import type { AppInfoResult, AppInfoValues } from "../types/appInfo";
import type { AppInfoResponseDto } from "../types/dto";

const NO_APP_INFO: AppInfoValues = {
  serverVersion: "", updateRequirement: AppUpdateRequirement.NONE, ipCountryCode: ""
};

export function appInfoValuesOf(appInfo: AppInfoResult): AppInfoValues {
  if (appInfo.status === AppInfoStatus.SUCCESS) {
    return appInfo;
  }
  return NO_APP_INFO;
}

export async function getAppInfo(): Promise<AppInfoResult> {
  try {
    const data: AppInfoResponseDto = await requestAppInfo();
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

function judgeUpdateRequirement(info: AppInfoResponseDto): AppUpdateRequirement {
  if (isVersionBefore(APP_VERSION, info.minVersion ?? "")) {
    return AppUpdateRequirement.FORCE;
  }
  if (isVersionBefore(APP_VERSION, info.latestVersion ?? "")) {
    return AppUpdateRequirement.RECOMMEND;
  }
  return AppUpdateRequirement.NONE;
}
