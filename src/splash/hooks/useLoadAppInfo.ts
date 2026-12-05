import { useCallback, useState } from "react";

import { AppInfoStatus } from "../enums/appInfo";
import { getAppInfo } from "../services/appInfo";
import type { AppInfoResult } from "../types/appInfo";

export interface LoadAppInfo {
  appInfo: AppInfoResult;
  loadAppInfo: () => Promise<void>;
}

export function useLoadAppInfo(): LoadAppInfo {
  const [appInfo, setAppInfo] = useState<AppInfoResult>({ status: AppInfoStatus.LOADING });

  const loadAppInfo: () => Promise<void> = useCallback(async (): Promise<void> => {
    setAppInfo({ status: AppInfoStatus.LOADING });
    setAppInfo(await getAppInfo());
  }, []);

  return { appInfo, loadAppInfo };
}
