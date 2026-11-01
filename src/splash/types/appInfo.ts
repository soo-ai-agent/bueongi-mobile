import type { AppInfoStatus } from "../enums/appInfo";

export type AppInfoResult =
  | { status: AppInfoStatus.SUCCESS; serverVersion: string }
  | { status: AppInfoStatus.LOADING }
  | { status: AppInfoStatus.FAILED };
