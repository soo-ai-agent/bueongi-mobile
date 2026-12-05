import { useRef } from "react";
import type { WebView } from "react-native-webview";
import { useMapRenderSync } from "./useMapRenderSync";
import { useMapRotation } from "./useMapRotation";
import { useMapCommands } from "./useMapCommands";
import { useMapMessages } from "./useMapMessages";
import type { MapMarker } from "../../common/types/map";
import type { LatLng } from "../../common/types/types";

interface KakaoMapViewParams {
  center: LatLng;
  level: number;
  markers: MapMarker[];
  path: LatLng[];
  currentLocation: LatLng | undefined;
  isCurrentLocationMoving: boolean;
  shouldShowHeadingIndicator: boolean;
  currentLocationBubbleTitle: string;
  currentLocationBubbleText: string;
  deviceDirection: number;
  markerCardTopInset: number;
  fitPathBottomInset: number;
  onMarkerCardHeightChange: (height: number) => void;
}

export function useKakaoMapView({
  center, level, markers, path, currentLocation, isCurrentLocationMoving, shouldShowHeadingIndicator,
  currentLocationBubbleTitle, currentLocationBubbleText, deviceDirection, markerCardTopInset, fitPathBottomInset,
  onMarkerCardHeightChange
}: KakaoMapViewParams) {
  const webViewRef = useRef<WebView>(null);

  const renderSync = useMapRenderSync(webViewRef, {
    center, level, markers, path, isCurrentLocationMoving, shouldShowHeadingIndicator,
    currentLocationBubbleTitle, currentLocationBubbleText, markerCardTopInset, fitPathBottomInset
  });
  const rotation = useMapRotation(webViewRef, deviceDirection);
  const commands = useMapCommands(webViewRef, currentLocation);
  const handleWebViewMessage = useMapMessages(onMarkerCardHeightChange);

  return {
    webViewRef, html: renderSync.html, payload: renderSync.payload,
    handleWebViewLoadEnd: renderSync.handleWebViewLoadEnd,
    isHeadingEnabled: rotation.isHeadingEnabled, toggleHeading: rotation.toggleHeading,
    zoomIn: commands.zoomIn, zoomOut: commands.zoomOut,
    moveToCurrentLocation: commands.moveToCurrentLocation, handleWebViewMessage
  };
}
