import { useCallback, useState } from "react";

import { AppInfoStatus } from "../enums/appInfo";
import { getAppInfo } from "../services/appInfo";
import type { AppInfoResult } from "../types/appInfo";

export function useLoadAppInfo() {
  const [appInfo, setAppInfo] = useState<AppInfoResult>({ status: AppInfoStatus.LOADING });

  const loadAppInfo = useCallback(async (): Promise<void> => {
    setAppInfo({ status: AppInfoStatus.LOADING });
    setAppInfo(await getAppInfo());
  }, []);

  return { appInfo, loadAppInfo };
}
