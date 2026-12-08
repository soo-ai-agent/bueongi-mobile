import type { RequestOptions } from "react-native-google-mobile-ads";

let isPersonalizationAllowed: boolean = false;

export function setAdPersonalization(isAllowed: boolean): void {
  isPersonalizationAllowed = isAllowed;
}

export function getAdRequestOptions(): RequestOptions {
  return { requestNonPersonalizedAdsOnly: !isPersonalizationAllowed };
}
