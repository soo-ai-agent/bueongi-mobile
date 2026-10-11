import type { AppInfoOutcome } from "../enums/appInfo";

export type AppInfoResult =
  | { outcome: AppInfoOutcome.LOADED; info: AppInfo }
  | { outcome: AppInfoOutcome.UNREACHABLE };

export interface AppInfo {
  serverVersion: string;
}
