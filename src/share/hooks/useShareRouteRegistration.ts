import { useEffect } from "react";
import { ShareLinkStatus } from "../enums/share";
import { registerShareRouteUntilSaved, type ShareRouteRegistration } from "../services/shareRouteRegistration";
import type { ShareLinkState, ShareRoute } from "../types/share";

/**
 * 공유가 활성이면 보호자 지도용 경로를 서버에 등록합니다.
 *
 * @param link 공유 링크 상태
 * @param route 등록할 경로
 */
export function useShareRouteRegistration(link: ShareLinkState, route: ShareRoute): void {
  useEffect(() => {
    if (link.status !== ShareLinkStatus.ACTIVE) {
      return;
    }
    const registration: ShareRouteRegistration = registerShareRouteUntilSaved(link.share, route);
    return () => {
      registration.stop();
    };
  }, [link, route]);
}
