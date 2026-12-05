import { useCallback, useEffect, useState } from "react";
import type { RefObject } from "react";
import type { WebView } from "react-native-webview";
import { runInWebView } from "../../common/lib/runInWebView";

const NORTH_UP_HEADING = 0;

export function useMapRotation(webViewRef: RefObject<WebView | null>, deviceDirection: number) {
  const [isHeadingEnabled, setIsHeadingEnabled] = useState(false);

  useEffect(() => {
    runInWebView(webViewRef, `window.__setOwlDirection && window.__setOwlDirection(${deviceDirection});`);
  }, [webViewRef, deviceDirection]);

  useEffect(() => {
    const mapHeading = isHeadingEnabled ? deviceDirection : NORTH_UP_HEADING;
    runInWebView(webViewRef, `window.__setHeading && window.__setHeading(${mapHeading});`);
  }, [webViewRef, deviceDirection, isHeadingEnabled]);

  const toggleHeading = useCallback(() => {
    setIsHeadingEnabled((previous) => !previous);
  }, []);

  return { isHeadingEnabled, toggleHeading };
}
