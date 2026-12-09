import { useQuery } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";
import { AppInformationStatus } from "../enums/appInformation";
import { GpsRegion } from "../enums/startup";
import { getAppInformation } from "../services/appInformation";
import { checkGpsRegion } from "../services/region";
import type { AppInformationResult } from "../types/appInformation";

const APP_INFORMATION_LOADING: AppInformationResult = { status: AppInformationStatus.LOADING };

export interface StartupCheck {
  appInformation: AppInformationResult;
  gpsRegion: GpsRegion;
  checkStartup: () => void;
}

/**
 * 서버 앱 정보와 현재 위치의 국가를 확인합니다.
 *
 * @returns 앱 정보, 위치 국가와 다시 확인하는 함수
 */
export function useStartupCheck(): StartupCheck {
  const appInformationQuery: UseQueryResult<AppInformationResult, Error> = useQuery({
    queryKey: ["app-info"],
    queryFn: getAppInformation,
  });
  const gpsRegionQuery: UseQueryResult<GpsRegion, Error> = useQuery({
    queryKey: ["gps-region"],
    queryFn: checkGpsRegion,
  });

  const checkStartup = (): void => {
    void appInformationQuery.refetch();
    void gpsRegionQuery.refetch();
  };

  return {
    appInformation: readAppInformation(appInformationQuery),
    gpsRegion: getGpsRegion(gpsRegionQuery),
    checkStartup
  };
}

function readAppInformation(query: UseQueryResult<AppInformationResult, Error>): AppInformationResult {
  if (query.isFetching) {
    return APP_INFORMATION_LOADING;
  }
  if (!query.isSuccess) {
    return APP_INFORMATION_LOADING;
  }
  return query.data;
}

function getGpsRegion(query: UseQueryResult<GpsRegion, Error>): GpsRegion {
  if (query.isFetching) {
    return GpsRegion.CHECKING;
  }
  if (!query.isSuccess) {
    return GpsRegion.CHECKING;
  }
  return query.data;
}
