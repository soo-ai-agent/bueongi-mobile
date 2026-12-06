import type { AppInfoStatus, AppUpdateRequirement } from "../enums/appInfo";

export interface AppInfoValues {
  serverVersion: string;
  updateRequirement: AppUpdateRequirement;
  ipCountryCode: string;
}

export type AppInfoResult =
  | ({ status: AppInfoStatus.SUCCESS } & AppInfoValues)
  | { status: AppInfoStatus.LOADING }
  | { status: AppInfoStatus.FAILED };
