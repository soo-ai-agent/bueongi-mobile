import { initializeAds } from "../../common/lib/ads/admob";
import { createClientId, getClientId } from "../../common/lib/clientId";
import { warmUpLocation } from "../../common/lib/userLocationManager";

// 앱 시작 1회 준비 — backgroundShareLocation 처럼 App.tsx 의 부수효과 import 로 실행된다.
warmUpLocation();
initializeAds();
void getClientId().then((clientId) => {
  if (clientId === null || clientId.length === 0) {
    return createClientId();
  }
  return clientId;
});
