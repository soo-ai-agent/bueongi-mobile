import { httpClient } from "../../common/api/httpClient";
import { AdPlacement } from "../enums/ads";

export function recordAdImpression(placement: AdPlacement): void {
  // 집계는 화면 흐름과 무관하다 — 실패해도 사용자에게 알리지 않는다.
  void httpClient.post("/api/ads/impression", { placement }).catch(() => {});
}
