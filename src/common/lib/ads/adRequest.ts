import type { RequestOptions } from "react-native-google-mobile-ads";

let isPersonalAdsAllowed: boolean = false;

export function setPersonalAds(isAllowed: boolean): void {
  isPersonalAdsAllowed = isAllowed;
}

export function getAdRequestOptions(): RequestOptions {
  return { requestNonPersonalizedAdsOnly: !isPersonalAdsAllowed };
}
