import { useCallback, useEffect, useMemo } from "react";
import type { RefObject } from "react";
import type { WebView } from "react-native-webview";
import { KAKAO_JS_KEY } from "../../common/lib/config";
import { buildKakaoMapHtml } from "../lib/kakaoMapHtml";
import { runInWebView } from "../../common/lib/runInWebView";
import type { MapRenderPayload } from "../types/map";
import type { MapMarker } from "../../common/types/map";
import type { LatLng } from "../../common/types/types";

export interface MapRenderParams {
  center: LatLng;
  level: number;
  markers: MapMarker[];
  path: LatLng[];
  isCurrentLocationMoving: boolean;
  shouldShowHeadingIndicator: boolean;
  currentLocationBubbleTitle: string;
  currentLocationBubbleText: string;
  markerCardTopInset: number;
  fitPathBottomInset: number;
}

export interface MapRenderSync {
  html: string;
  payload: string;
  handleWebViewLoadEnd: () => void;
}

export function useMapRenderSync(webViewRef: RefObject<WebView | null>, params: MapRenderParams): MapRenderSync {
  const {
    center, level, markers, path, isCurrentLocationMoving, shouldShowHeadingIndicator,
    currentLocationBubbleTitle, currentLocationBubbleText, markerCardTopInset, fitPathBottomInset
  }: MapRenderParams = params;

  const html: string = useMemo<string>(() => buildKakaoMapHtml(KAKAO_JS_KEY), []);

  const payload: string = useMemo<string>(() => {
    const renderPayload: MapRenderPayload = {
      center, level, markers, path, poiCardTop: markerCardTopInset,
      fitBottom: fitPathBottomInset, fitTop: markerCardTopInset, moving: isCurrentLocationMoving,
      showHeading: shouldShowHeadingIndicator, bubbleTitle: currentLocationBubbleTitle,
      bubbleText: currentLocationBubbleText
    };
    return JSON.stringify(renderPayload);
  }, [
    center, level, markers, path, markerCardTopInset, fitPathBottomInset, isCurrentLocationMoving,
    shouldShowHeadingIndicator, currentLocationBubbleTitle, currentLocationBubbleText
  ]);

  const pushPayload: () => void = useCallback(() => {
    runInWebView(webViewRef, `window.__update && window.__update(${payload});`);
  }, [webViewRef, payload]);

  useEffect(pushPayload, [pushPayload]);

  // Android 는 콘텐츠 로드 전 주입이 보장되지 않아, WebView 로드가 끝나면 payload 를 다시 보낸다.
  return { html, payload, handleWebViewLoadEnd: pushPayload };
}
