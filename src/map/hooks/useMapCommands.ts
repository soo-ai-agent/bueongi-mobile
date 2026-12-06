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
  canMoveToCurrentLocation: boolean;
}

export function useMapCommands(webViewRef: RefObject<WebView | null>, markers: MapMarker[]): MapCommands {
  const zoomIn: () => void = useCallback(() => {
    runInWebView(webViewRef, `window.__zoomBy && window.__zoomBy(1);`);
  }, [webViewRef]);

  const zoomOut: () => void = useCallback(() => {
    runInWebView(webViewRef, `window.__zoomBy && window.__zoomBy(-1);`);
  }, [webViewRef]);

  const moveToCurrentLocation: () => void = useCallback(() => {
    for (const marker of markers.filter(isCurrentLocation)) {
      const currentLocation: LatLng = { lat: marker.lat, lng: marker.lng };
      runInWebView(webViewRef, `window.__centerOn && window.__centerOn(${JSON.stringify(currentLocation)});`);
      return;
    }
  }, [webViewRef, markers]);

  return { zoomIn, zoomOut, moveToCurrentLocation, canMoveToCurrentLocation: markers.some(isCurrentLocation) };
}
