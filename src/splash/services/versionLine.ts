import { AppInfoLabel, AppInfoStatus } from "../enums/appInfo";
import { APP_VERSION } from "../lib/appVersion";
import type { AppInfoResult } from "../types/appInfo";

/** "App v1.0.0 · Server v1.2.3" — 앱 버전은 항상, 서버 버전은 받은 뒤에만 붙습니다. */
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
