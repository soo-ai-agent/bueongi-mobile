import { useCallback, useEffect, useMemo, useState } from "react";
import type { RefObject } from "react";
import type { WebView } from "react-native-webview";
import { KAKAO_JS_KEY } from "../../common/lib/config";
import { buildKakaoMapHtml } from "../lib/kakaoMapHtml";
import { runInWebView } from "../lib/runInWebView";
import type { MapRenderPayload } from "../types/map";

export interface MapRenderSync {
  isKeyMissing: boolean;
  html: string;
  payload: string;
  handleWebViewLoadEnd: () => void;
}

/**
 * 지도에 그릴 값이 바뀌면 WebView 로 보냅니다.
 *
 * @param webViewRef 지도 WebView 참조
 * @param params 지도에 그릴 값
 * @returns 지도 HTML, 보낸 값, 로드 완료 핸들러
 */
export function useMapRenderSync(webViewRef: RefObject<WebView | null>, params: MapRenderPayload): MapRenderSync {
  const {
    center, level, markers, path, isCurrentLocationMoving, shouldShowHeadingIndicator,
    currentLocationBubbleTitle, currentLocationBubbleText, markerCardTopInset, markerCardBottomInset,
    isMarkerCardDocked, fitPathBottomInset, alternativeRoutes, selectedRouteLabel, isCenterPickEnabled,
    isPositionAddressEnabled, focusedMarkerType
  }: MapRenderPayload = params;

  const [html] = useState<string>(() => buildKakaoMapHtml(KAKAO_JS_KEY));

  const payload: string = useMemo<string>(() => {
    const renderPayload: MapRenderPayload = {
      center,
      level,
      markers,
      path,
      isCurrentLocationMoving,
      shouldShowHeadingIndicator,
      currentLocationBubbleTitle,
      currentLocationBubbleText,
      markerCardTopInset,
      markerCardBottomInset,
      isMarkerCardDocked,
      fitPathBottomInset,
      alternativeRoutes,
      selectedRouteLabel,
      isCenterPickEnabled,
      isPositionAddressEnabled,
      focusedMarkerType,
    };
    return JSON.stringify(renderPayload);
  }, [
    center, level, markers, path, isCurrentLocationMoving, shouldShowHeadingIndicator,
    currentLocationBubbleTitle, currentLocationBubbleText, markerCardTopInset, markerCardBottomInset,
    isMarkerCardDocked, fitPathBottomInset, alternativeRoutes, selectedRouteLabel, isCenterPickEnabled,
    isPositionAddressEnabled, focusedMarkerType
  ]);

  const pushPayload: () => void = useCallback(() => {
    runInWebView(webViewRef, `window.__update && window.__update(${payload});`);
  }, [webViewRef, payload]);

  useEffect(pushPayload, [pushPayload]);

  return { isKeyMissing: KAKAO_JS_KEY === "", html, payload, handleWebViewLoadEnd: pushPayload };
}
