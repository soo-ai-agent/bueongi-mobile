import { useQuery } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";
import { AppInfoStatus } from "../enums/appInfo";
import { GpsRegion } from "../enums/startup";
import { getAppInfo } from "../services/appInfo";
import { checkGpsRegion } from "../services/region";
import type { AppInfoResult } from "../types/appInfo";

const APP_INFO_LOADING: AppInfoResult = { status: AppInfoStatus.LOADING };

export interface StartupCheck {
  appInfo: AppInfoResult;
  gpsRegion: GpsRegion;
  checkStartup: () => void;
}

export function useStartupCheck(): StartupCheck {
  const appInfoQuery: UseQueryResult<AppInfoResult, Error> = useQuery({
    queryKey: ["app-info"], queryFn: getAppInfo
  });
  const gpsRegionQuery: UseQueryResult<GpsRegion, Error> = useQuery({
    queryKey: ["gps-region"], queryFn: checkGpsRegion
  });

  const checkStartup = (): void => {
    void appInfoQuery.refetch();
    void gpsRegionQuery.refetch();
  };

  return {
    appInfo: appInfoQuery.isFetching || !appInfoQuery.isSuccess ? APP_INFO_LOADING : appInfoQuery.data,
    gpsRegion: gpsRegionQuery.isFetching || !gpsRegionQuery.isSuccess ? GpsRegion.CHECKING : gpsRegionQuery.data,
    checkStartup
  };
}
