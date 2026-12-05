import { useCallback } from "react";
import type { RefObject } from "react";
import type { WebView } from "react-native-webview";
import { runInWebView } from "../../common/lib/runInWebView";
import type { LatLng } from "../../common/types/types";

export function useMapCommands(webViewRef: RefObject<WebView | null>, currentLocation: LatLng | undefined) {
  const zoomIn = useCallback(() => {
    runInWebView(webViewRef, `window.__zoomBy && window.__zoomBy(1);`);
  }, [webViewRef]);

  const zoomOut = useCallback(() => {
    runInWebView(webViewRef, `window.__zoomBy && window.__zoomBy(-1);`);
  }, [webViewRef]);

  const moveToCurrentLocation = useCallback(() => {
    if (!currentLocation) {
      return;
    }
    runInWebView(
      webViewRef,
      `window.__centerOn && window.__centerOn(${JSON.stringify(currentLocation)});`,
    );
  }, [webViewRef, currentLocation]);

  return { zoomIn, zoomOut, moveToCurrentLocation };
}
