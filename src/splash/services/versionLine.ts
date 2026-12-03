import { AppInfoLabel, AppInfoStatus } from "../enums/appInfo";
import { APP_VERSION } from "../lib/appVersion";
import type { AppInfoResult } from "../types/appInfo";

export function getVersionLine(appInfo: AppInfoResult): string {
  const parts: string[] = [];

  if (APP_VERSION) {
    parts.push(`${AppInfoLabel.APP} v${APP_VERSION}`);
  }

  if (appInfo.status === AppInfoStatus.SUCCESS && appInfo.serverVersion) {
    parts.push(`${AppInfoLabel.SERVER} v${appInfo.serverVersion}`);
  }

  return parts.join(" · ");
}
