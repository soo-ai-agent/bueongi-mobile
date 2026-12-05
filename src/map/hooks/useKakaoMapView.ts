import { useRef } from "react";
import type { RefObject } from "react";
import type { WebView, WebViewMessageEvent } from "react-native-webview";
import { KAKAO_JS_KEY } from "../../common/lib/config";
import { useMapRenderSync, type MapRenderSync } from "./useMapRenderSync";
import { useMapRotation, type MapRotation } from "./useMapRotation";
import { useMapCommands, type MapCommands } from "./useMapCommands";
import { useMapMessages } from "./useMapMessages";
import type { MapRenderPayload } from "../types/map";
import type { LatLng } from "../../common/types/types";

interface KakaoMapViewParams extends MapRenderPayload {
  currentLocation: LatLng | undefined;
  deviceDirection: number;
  onMarkerCardHeightChange: (height: number) => void;
}

export interface KakaoMapViewState {
  hasKakaoJsKey: boolean;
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

export function useKakaoMapView(params: KakaoMapViewParams): KakaoMapViewState {
  const webViewRef: RefObject<WebView | null> = useRef<WebView>(null);

  const renderSync: MapRenderSync = useMapRenderSync(webViewRef, params);
  const rotation: MapRotation = useMapRotation(webViewRef, params.deviceDirection);
  const commands: MapCommands = useMapCommands(webViewRef, params.currentLocation);
  const handleWebViewMessage: (event: WebViewMessageEvent) => void = useMapMessages(params.onMarkerCardHeightChange);

  return {
    hasKakaoJsKey: KAKAO_JS_KEY !== "",
    webViewRef, html: renderSync.html, payload: renderSync.payload,
    handleWebViewLoadEnd: renderSync.handleWebViewLoadEnd,
    isHeadingEnabled: rotation.isHeadingEnabled, toggleHeading: rotation.toggleHeading,
    zoomIn: commands.zoomIn, zoomOut: commands.zoomOut,
    moveToCurrentLocation: commands.moveToCurrentLocation, handleWebViewMessage
  };
}
