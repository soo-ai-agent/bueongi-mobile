import type { AppInfoStatus, AppUpdateNeed } from "../enums/appInfo";

export interface AppInfoValues {
  updateNeed: AppUpdateNeed;
  ipCountryCode: string;
}

export type AppInfoResult =
  | ({ status: AppInfoStatus.SUCCESS } & AppInfoValues)
  | { status: AppInfoStatus.LOADING }
  | { status: AppInfoStatus.FAILED };
