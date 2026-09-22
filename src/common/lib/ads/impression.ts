import { httpClient } from "../../api/httpClient";
import { AdPlacement } from "../../enums/ads";

export function recordAdImpression(placement: AdPlacement): void {
  void httpClient.post("/api/ads/impression", { placement }).catch(() => {});
}
