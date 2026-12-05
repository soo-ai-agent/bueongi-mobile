import { useCallback, useEffect, useState } from "react";
import type { RefObject } from "react";
import type { WebView } from "react-native-webview";
import { runInWebView } from "../../common/lib/runInWebView";

const NORTH_UP_HEADING: number = 0;

export interface MapRotation {
  isHeadingEnabled: boolean;
  toggleHeading: () => void;
}

export function useMapRotation(webViewRef: RefObject<WebView | null>, deviceDirection: number): MapRotation {
  const [isHeadingEnabled, setIsHeadingEnabled] = useState<boolean>(false);

  useEffect(() => {
    runInWebView(webViewRef, `window.__setOwlDirection && window.__setOwlDirection(${deviceDirection});`);
  }, [webViewRef, deviceDirection]);

  useEffect(() => {
    const mapHeading: number = isHeadingEnabled ? deviceDirection : NORTH_UP_HEADING;
    runInWebView(webViewRef, `window.__setHeading && window.__setHeading(${mapHeading});`);
  }, [webViewRef, deviceDirection, isHeadingEnabled]);

  const toggleHeading: () => void = useCallback(() => {
    setIsHeadingEnabled((previous) => !previous);
  }, []);

  return { isHeadingEnabled, toggleHeading };
}
