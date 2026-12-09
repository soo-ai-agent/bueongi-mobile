import { loadAppInformation } from "../api/appInformation";
import { AppInformationStatus, AppUpdateNeed } from "../enums/appInformation";
import { APP_VERSION, isVersionBefore } from "../lib/appVersion";
import type { AppInformationResult, AppInformationValues } from "../types/appInformation";
import type { AppInformationResponseDto } from "../types/dto";

const NO_APP_INFORMATION: AppInformationValues = { updateNeed: AppUpdateNeed.NONE, ipCountryCode: "" };

export function getAppInformationValues(appInformation: AppInformationResult): AppInformationValues {
  if (appInformation.status === AppInformationStatus.SUCCESS) {
    return appInformation;
  }
  return NO_APP_INFORMATION;
}

export async function getAppInformation(): Promise<AppInformationResult> {
  try {
    const dto: AppInformationResponseDto = await loadAppInformation();
    return {
      status: AppInformationStatus.SUCCESS,
      updateNeed: getUpdateNeed(dto),
      ipCountryCode: dto.ipCountryCode ?? "",
    };
  } catch {
    return { status: AppInformationStatus.FAILED };
  }
}

function getUpdateNeed(dto: AppInformationResponseDto): AppUpdateNeed {
  if (isVersionBefore(APP_VERSION, dto.minVersion ?? "")) {
    return AppUpdateNeed.FORCE;
  }
  if (isVersionBefore(APP_VERSION, dto.latestVersion ?? "")) {
    return AppUpdateNeed.RECOMMEND;
  }
  return AppUpdateNeed.NONE;
}
