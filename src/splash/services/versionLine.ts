import { AppInfoLabel } from "../enums/appInfo";
import { APP_VERSION } from "../lib/appVersion";
import type { AppInfoResult } from "../types/appInfo";
import { appInfoValuesOf } from "./appInfo";

export function getVersionLine(appInfo: AppInfoResult): string {
  const parts: string[] = [];
  const serverVersion: string = appInfoValuesOf(appInfo).serverVersion;

  if (APP_VERSION !== "") {
    parts.push(`${AppInfoLabel.APP} v${APP_VERSION}`);
  }

  if (serverVersion !== "") {
    parts.push(`${AppInfoLabel.SERVER} v${serverVersion}`);
  }

  return parts.join(" · ");
}
