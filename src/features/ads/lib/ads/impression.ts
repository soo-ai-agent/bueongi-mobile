import { API_BASE_URL } from "../../../../shared/lib/config";
import { AdPlacement } from "../../enums/ads";


export function recordAdImpression(placement: AdPlacement): void {
  fetch(`${API_BASE_URL}/api/ads/impression`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ placement }),
  }).catch(() => {});
}
