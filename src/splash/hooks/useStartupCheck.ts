import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { AppInfoStatus } from "../enums/appInfo";
import { GpsRegion } from "../enums/startup";
import { getAppInfo } from "../services/appInfo";
import { checkGpsRegion } from "../services/region";
import type { AppInfoResult } from "../types/appInfo";

export interface StartupCheck {
  appInfo: AppInfoResult;
  gpsRegion: GpsRegion;
  checkStartup: () => void;
}

export function useStartupCheck(): StartupCheck {
  const [appInfo, setAppInfo] = useState<AppInfoResult>({ status: AppInfoStatus.LOADING });
  const [gpsRegion, setGpsRegion] = useState<GpsRegion>(GpsRegion.CHECKING);
  const requestNumberRef: RefObject<number> = useRef<number>(0);

  const checkStartup: () => void = useCallback((): void => {
    requestNumberRef.current += 1;
    const requestNumber: number = requestNumberRef.current;
    setAppInfo({ status: AppInfoStatus.LOADING });
    setGpsRegion(GpsRegion.CHECKING);
    void getAppInfo().then((loaded: AppInfoResult): void => {
      if (requestNumber === requestNumberRef.current) {
        setAppInfo(loaded);
      }
    });
    void checkGpsRegion().then((region: GpsRegion): void => {
      if (requestNumber === requestNumberRef.current) {
        setGpsRegion(region);
      }
    });
  }, []);

  useEffect(checkStartup, [checkStartup]);

  return { appInfo, gpsRegion, checkStartup };
}
