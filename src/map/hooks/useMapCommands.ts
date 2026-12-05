import { useCallback } from "react";
import type { RefObject } from "react";
import type { WebView } from "react-native-webview";
import { runInWebView } from "../lib/runInWebView";
import { isCurrentLocation } from "../lib/currentLocationMarker";
import type { MapMarker } from "../../common/types/map";
import type { LatLng } from "../../common/types/types";

export interface MapCommands {
  zoomIn: () => void;
  zoomOut: () => void;
  moveToCurrentLocation: () => void;
}

export function useMapCommands(webViewRef: RefObject<WebView | null>, markers: MapMarker[]): MapCommands {
  const zoomIn: () => void = useCallback(() => {
    runInWebView(webViewRef, `window.__zoomBy && window.__zoomBy(1);`);
  }, [webViewRef]);

  const zoomOut: () => void = useCallback(() => {
    runInWebView(webViewRef, `window.__zoomBy && window.__zoomBy(-1);`);
  }, [webViewRef]);

  const moveToCurrentLocation: () => void = useCallback(() => {
    const currentLocationMarker: MapMarker | undefined = markers.find(isCurrentLocation);
    if (!currentLocationMarker) {
      return;
    }
    const currentLocation: LatLng = { lat: currentLocationMarker.lat, lng: currentLocationMarker.lng };
    runInWebView(
      webViewRef,
      `window.__centerOn && window.__centerOn(${JSON.stringify(currentLocation)});`,
    );
  }, [webViewRef, markers]);

  return { zoomIn, zoomOut, moveToCurrentLocation };
}
