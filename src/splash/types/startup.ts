import type { AppUpdateRequirement } from "../enums/appInfo";

export interface StartupResult {
  updateRequirement: AppUpdateRequirement;
  isOnboarded: boolean;
  shouldAskLocation: boolean;
}
