import type { AppInfoStatus, AppUpdateRequirement } from "../enums/appInfo";

export type AppInfoResult =
  | {
      status: AppInfoStatus.SUCCESS;
      serverVersion: string;
      updateRequirement: AppUpdateRequirement;
      ipCountryCode: string;
    }
  | { status: AppInfoStatus.LOADING }
  | { status: AppInfoStatus.FAILED };
