import { useCallback, useEffect, useState } from "react";
import type { RefObject } from "react";
import type { WebView } from "react-native-webview";
import { runInWebView } from "../lib/runInWebView";

const NORTH_UP_DEGREES: number = 0;

export interface MapRotation {
  isRotationOn: boolean;
  switchRotation: () => void;
}

function getMapDegrees(isRotationOn: boolean, deviceDirection: number): number {
  if (isRotationOn) {
    return deviceDirection;
  }
  return NORTH_UP_DEGREES;
}

/**
 * 기기 방향을 지도에 전하고, 지도를 진행 방향으로 돌릴지 정합니다.
 *
 * @param webViewRef 지도 WebView 참조
 * @param deviceDirection 기기 방향 각도(도)
 * @returns 방향 회전 사용 여부와 전환 함수
 */
export function useMapRotation(webViewRef: RefObject<WebView | null>, deviceDirection: number): MapRotation {
  const [isRotationOn, setIsRotationOn] = useState<boolean>(false);
  const mapDegrees: number = getMapDegrees(isRotationOn, deviceDirection);

  useEffect(() => {
    runInWebView(webViewRef, `window.__setOwlDirection && window.__setOwlDirection(${deviceDirection});`);
  }, [webViewRef, deviceDirection]);

  useEffect(() => {
    runInWebView(webViewRef, `window.__setHeading && window.__setHeading(${mapDegrees});`);
  }, [webViewRef, mapDegrees]);

  const switchRotation: () => void = useCallback(() => {
    setIsRotationOn((previous: boolean) => !previous);
  }, []);

  return { isRotationOn, switchRotation };
}
