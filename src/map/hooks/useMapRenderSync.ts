import { useCallback, useEffect, useMemo } from "react";
import type { RefObject } from "react";
import type { WebView } from "react-native-webview";
import { KAKAO_JS_KEY } from "../../common/lib/config";
import { useColors } from "../../common/lib/theme";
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
  /** WebView 로드 완료 시 payload 재전송(콘텐츠 로드 전 주입이 보장되지 않는 Android 대비). */
  handleWebViewLoadEnd: () => void;
}

/** 지도 상태를 WebView payload 로 동기화하는 일 하나만 책임진다. */
export function useMapRenderSync(
  webViewRef: RefObject<WebView | null>,
  params: MapRenderParams,
): MapRenderSync {
  const {
    center, level, markers, path, isCurrentLocationMoving, shouldShowHeadingIndicator,
    currentLocationBubbleTitle, currentLocationBubbleText, markerCardTopInset, fitPathBottomInset
  } = params;

  const colors = useColors();
  const html: string = useMemo<string>(() => buildKakaoMapHtml(KAKAO_JS_KEY, colors), [colors]);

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

  const pushPayload = useCallback((): void => {
    runInWebView(webViewRef, `window.__update && window.__update(${payload});`);
  }, [webViewRef, payload]);

  useEffect(pushPayload, [pushPayload]);

  return { html, payload, handleWebViewLoadEnd: pushPayload };
}
