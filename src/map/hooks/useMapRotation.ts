import { useCallback, useEffect, useState } from "react";
import type { RefObject } from "react";
import type { WebView } from "react-native-webview";
import { runInWebView } from "../../common/lib/runInWebView";

export interface MapRotation {
  isHeadingEnabled: boolean;
  toggleHeading: () => void;
}

/** 기기 방향을 지도에 전달하는 일 하나만 책임진다 — 부엉이 바라보기와 지도 회전 토글. */
export function useMapRotation(
  webViewRef: RefObject<WebView | null>,
  deviceDirection: number,
): MapRotation {
  const [isHeadingEnabled, setIsHeadingEnabled] = useState<boolean>(false);

  useEffect((): void => {
    runInWebView(webViewRef, `window.__setOwlDirection && window.__setOwlDirection(${deviceDirection});`);
  }, [webViewRef, deviceDirection]);

  useEffect((): void => {
    let mapDirection: number = 0;
    if (isHeadingEnabled) {
      mapDirection = deviceDirection;
    }
    runInWebView(webViewRef, `window.__setHeading && window.__setHeading(${mapDirection});`);
  }, [webViewRef, deviceDirection, isHeadingEnabled]);

  const toggleHeading = useCallback((): void => {
    setIsHeadingEnabled((previous) => !previous);
  }, []);

  return { isHeadingEnabled, toggleHeading };
}
