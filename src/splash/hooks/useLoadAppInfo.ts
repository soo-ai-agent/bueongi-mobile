import { useCallback, useState } from "react";

import { AppInfoStatus } from "../enums/appInfo";
import { getAppInfo } from "../services/appInfo";
import type { AppInfoResult } from "../types/appInfo";

/** 서버 앱 정보 조회 하나만 책임집니다. 로드는 useStartup 이 부릅니다. */
export function useLoadAppInfo() {
  const [appInfo, setAppInfo] = useState<AppInfoResult>({ status: AppInfoStatus.LOADING });

  const loadAppInfo = useCallback(async (): Promise<void> => {
    setAppInfo({ status: AppInfoStatus.LOADING });
    setAppInfo(await getAppInfo());
  }, []);

  return { appInfo, loadAppInfo };
}
