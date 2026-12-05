import { useRef } from "react";
import type { RefObject } from "react";
import type { WebView, WebViewMessageEvent } from "react-native-webview";
import { useMapRenderSync, type MapRenderSync } from "./useMapRenderSync";
import { useMapRotation, type MapRotation } from "./useMapRotation";
import { useMapCommands, type MapCommands } from "./useMapCommands";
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

export interface KakaoMapViewState {
  webViewRef: RefObject<WebView | null>;
  html: string;
  payload: string;
  handleWebViewLoadEnd: () => void;
  isHeadingEnabled: boolean;
  toggleHeading: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  moveToCurrentLocation: () => void;
  handleWebViewMessage: (event: WebViewMessageEvent) => void;
}

export function useKakaoMapView({
  center, level, markers, path, currentLocation, isCurrentLocationMoving, shouldShowHeadingIndicator,
  currentLocationBubbleTitle, currentLocationBubbleText, deviceDirection, markerCardTopInset, fitPathBottomInset,
  onMarkerCardHeightChange
}: KakaoMapViewParams): KakaoMapViewState {
  const webViewRef: RefObject<WebView | null> = useRef<WebView>(null);

  const renderSync: MapRenderSync = useMapRenderSync(webViewRef, {
    center, level, markers, path, isCurrentLocationMoving, shouldShowHeadingIndicator,
    currentLocationBubbleTitle, currentLocationBubbleText, markerCardTopInset, fitPathBottomInset
  });
  const rotation: MapRotation = useMapRotation(webViewRef, deviceDirection);
  const commands: MapCommands = useMapCommands(webViewRef, currentLocation);
  const handleWebViewMessage: (event: WebViewMessageEvent) => void = useMapMessages(onMarkerCardHeightChange);

  return {
    webViewRef, html: renderSync.html, payload: renderSync.payload,
    handleWebViewLoadEnd: renderSync.handleWebViewLoadEnd,
    isHeadingEnabled: rotation.isHeadingEnabled, toggleHeading: rotation.toggleHeading,
    zoomIn: commands.zoomIn, zoomOut: commands.zoomOut,
    moveToCurrentLocation: commands.moveToCurrentLocation, handleWebViewMessage
  };
}
