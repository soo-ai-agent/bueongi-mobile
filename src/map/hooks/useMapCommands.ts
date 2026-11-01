import { useCallback } from "react";
import type { RefObject } from "react";
import type { WebView } from "react-native-webview";
import { runInWebView } from "../../common/lib/runInWebView";
import type { LatLng } from "../../common/types/types";

export interface MapCommands {
  zoomIn: () => void;
  zoomOut: () => void;
  moveToCurrentLocation: () => void;
}

/** 사용자 지도 조작 명령 하나만 책임진다 — 확대·축소·현재 위치로 이동. */
export function useMapCommands(
  webViewRef: RefObject<WebView | null>,
  currentLocation: LatLng | undefined,
): MapCommands {
  const zoomIn = useCallback((): void => {
    runInWebView(webViewRef, `window.__zoomBy && window.__zoomBy(1);`);
  }, [webViewRef]);

  const zoomOut = useCallback((): void => {
    runInWebView(webViewRef, `window.__zoomBy && window.__zoomBy(-1);`);
  }, [webViewRef]);

  const moveToCurrentLocation = useCallback((): void => {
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
