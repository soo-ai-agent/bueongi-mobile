import { useCallback, useEffect, useState } from "react";
import type { RefObject } from "react";
import type { WebView } from "react-native-webview";
import { runInWebView } from "../lib/runInWebView";

const NORTH_UP_HEADING: number = 0;

export interface MapRotation {
  isHeadingEnabled: boolean;
  toggleHeading: () => void;
}

function getMapHeading(isHeadingEnabled: boolean, deviceDirection: number): number {
  if (isHeadingEnabled) {
    return deviceDirection;
  }
  return NORTH_UP_HEADING;
}

/**
 * 기기 방향을 지도에 전하고, 지도를 진행 방향으로 돌릴지 정합니다.
 *
 * @param webViewRef 지도 WebView 참조
 * @param deviceDirection 기기 방향 각도(도)
 * @returns 방향 회전 사용 여부와 전환 함수
 */
export function useMapRotation(webViewRef: RefObject<WebView | null>, deviceDirection: number): MapRotation {
  const [isHeadingEnabled, setIsHeadingEnabled] = useState<boolean>(false);
  const mapHeading: number = getMapHeading(isHeadingEnabled, deviceDirection);

  useEffect(() => {
    runInWebView(webViewRef, `window.__setOwlDirection && window.__setOwlDirection(${deviceDirection});`);
  }, [webViewRef, deviceDirection]);

  useEffect(() => {
    runInWebView(webViewRef, `window.__setHeading && window.__setHeading(${mapHeading});`);
  }, [webViewRef, mapHeading]);

  const toggleHeading: () => void = useCallback(() => {
    setIsHeadingEnabled((previous: boolean) => !previous);
  }, []);

  return { isHeadingEnabled, toggleHeading };
}
