import type { AppInfoStatus, AppUpdateRequirement } from "../enums/appInfo";

export type AppInfoResult =
  | {
      status: AppInfoStatus.SUCCESS;
      serverVersion: string;
      updateRequirement: AppUpdateRequirement;
      /** 서버가 접속 IP로 본 국가 코드. 모르면 빈 문자열. */
      countryCode: string;
    }
  | { status: AppInfoStatus.LOADING }
  | { status: AppInfoStatus.FAILED };
