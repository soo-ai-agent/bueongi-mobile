import type { RequestOptions } from "react-native-google-mobile-ads";

let isPersonalizationAllowed: boolean = false;

export function setAdPersonalization(isAllowed: boolean): void {
  isPersonalizationAllowed = isAllowed;
}

export function adRequestOptions(): RequestOptions {
  return { requestNonPersonalizedAdsOnly: !isPersonalizationAllowed };
}
