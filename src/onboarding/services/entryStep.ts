import { EntryStep } from "../enums/entryStep";

export interface EntryNeeds {
  isAskingLocation: boolean;
  needsConsent: boolean;
  needsAdTracking: boolean;
}

export function getEntryStep({ isAskingLocation, needsConsent, needsAdTracking }: EntryNeeds): EntryStep {
  if (isAskingLocation) {
    return EntryStep.LOCATION_PERMISSION;
  }
  if (needsConsent) {
    return EntryStep.CONSENT;
  }
  if (needsAdTracking) {
    return EntryStep.AD_TRACKING;
  }
  return EntryStep.MAIN;
}
