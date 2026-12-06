import { useCallback, useRef, useState, type RefObject } from "react";

import { AppInfoStatus } from "../enums/appInfo";
import { getAppInfo } from "../services/appInfo";
import type { AppInfoResult } from "../types/appInfo";

export interface LoadAppInfo {
  appInfo: AppInfoResult;
  loadAppInfo: () => Promise<void>;
}

export function useLoadAppInfo(): LoadAppInfo {
  const [appInfo, setAppInfo] = useState<AppInfoResult>({ status: AppInfoStatus.LOADING });
  const requestNumberRef: RefObject<number> = useRef<number>(0);

  const loadAppInfo: () => Promise<void> = useCallback(async (): Promise<void> => {
    requestNumberRef.current += 1;
    const requestNumber: number = requestNumberRef.current;
    setAppInfo({ status: AppInfoStatus.LOADING });
    const loaded: AppInfoResult = await getAppInfo();
    if (requestNumber === requestNumberRef.current) {
      setAppInfo(loaded);
    }
  }, []);

  return { appInfo, loadAppInfo };
}
