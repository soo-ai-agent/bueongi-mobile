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

/**
 * 지도 WebView 에 확대, 축소, 현재 위치 이동 명령을 보냅니다.
 *
 * @param webViewRef 지도 WebView 참조
 * @param markers 지도에 그린 마커
 * @returns 지도 명령 함수와 현재 위치로 이동할 수 있는지
 */
export function useMapCommands(webViewRef: RefObject<WebView | null>, markers: MapMarker[]): MapCommands {
  const zoomIn: () => void = useCallback(() => {
    runInWebView(webViewRef, `window.__zoomBy && window.__zoomBy(1);`);
  }, [webViewRef]);

  const zoomOut: () => void = useCallback(() => {
    runInWebView(webViewRef, `window.__zoomBy && window.__zoomBy(-1);`);
  }, [webViewRef]);

  const moveToCurrentLocation: () => void = useCallback(() => {
    const currentLocationMarkers: MapMarker[] = markers.filter(isCurrentLocation);
    if (currentLocationMarkers.length === 0) {
      return;
    }

    const marker: MapMarker = currentLocationMarkers[0];
    const currentLocation: LatLng = { lat: marker.lat, lng: marker.lng };
    runInWebView(webViewRef, `window.__centerOn && window.__centerOn(${JSON.stringify(currentLocation)});`);
  }, [webViewRef, markers]);

  return { zoomIn, zoomOut, moveToCurrentLocation, canMoveToCurrentLocation: markers.some(isCurrentLocation) };
}
