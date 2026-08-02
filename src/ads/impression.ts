import { API_BASE_URL } from "../config";

export enum AdPlacement {
  INTERSTITIAL = "interstitial",
  NATIVE = "native",
}

export function recordAdImpression(placement: AdPlacement): void {
  fetch(`${API_BASE_URL}/api/ads/impression`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ placement }),
  }).catch(() => {});
}
