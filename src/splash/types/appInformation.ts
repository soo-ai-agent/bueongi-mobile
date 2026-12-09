import type { AppInformationStatus, AppUpdateNeed } from "../enums/appInformation";

export interface AppInformationValues {
  updateNeed: AppUpdateNeed;
  ipCountryCode: string;
}

export type AppInformationResult =
  | ({ status: AppInformationStatus.SUCCESS } & AppInformationValues)
  | { status: AppInformationStatus.LOADING }
  | { status: AppInformationStatus.FAILED };
