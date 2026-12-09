import { useCallback, useEffect, useMemo, useState } from "react";
import type { RefObject } from "react";
import type { WebView } from "react-native-webview";
import { KAKAO_JS_KEY } from "../../common/lib/configuration";
import { makeKakaoMapHtml } from "../lib/kakaoMapHtml";
import { runInWebView } from "../lib/runInWebView";
import type { MapRenderData, MapScriptData } from "../types/map";

export interface MapRenderSender {
  isKeyMissing: boolean;
  html: string;
  renderJson: string;
  sendAfterLoad: () => void;
}

/**
 * 지도에 그릴 값이 바뀌면 WebView 로 보냅니다.
 *
 * @param webViewRef 지도 WebView 참조
 * @param parameters 지도에 그릴 값
 * @returns 지도 HTML, 보낸 값, 로드 완료 핸들러
 */
export function useMapRenderSender(webViewRef: RefObject<WebView | null>, parameters: MapRenderData): MapRenderSender {
  const {
    center, level, markers, path, isCurrentLocationMoving, shouldShowDirection,
    currentLocationBubbleTitle, currentLocationBubbleText, markerCardTopInset, markerCardBottomInset,
    isMarkerCardAtBottom, fitPathBottomInset, otherRoutes, pickedRouteLabel, isCenterPickEnabled,
    isPositionAddressEnabled, focusedMarkerType
  }: MapRenderData = parameters;

  const [html] = useState<string>(() => makeKakaoMapHtml(KAKAO_JS_KEY));

  const renderJson: string = useMemo<string>(() => {
    const renderData: MapScriptData = {
      center,
      level,
      markers,
      path,
      isCurrentLocationMoving,
      shouldShowHeadingIndicator: shouldShowDirection,
      currentLocationBubbleTitle,
      currentLocationBubbleText,
      markerCardTopInset,
      markerCardBottomInset,
      isMarkerCardDocked: isMarkerCardAtBottom,
      fitPathBottomInset,
      alternativeRoutes: otherRoutes,
      selectedRouteLabel: pickedRouteLabel,
      isCenterPickEnabled,
      isPositionAddressEnabled,
      focusedMarkerType,
    };
    return JSON.stringify(renderData);
  }, [
    center, level, markers, path, isCurrentLocationMoving, shouldShowDirection,
    currentLocationBubbleTitle, currentLocationBubbleText, markerCardTopInset, markerCardBottomInset,
    isMarkerCardAtBottom, fitPathBottomInset, otherRoutes, pickedRouteLabel, isCenterPickEnabled,
    isPositionAddressEnabled, focusedMarkerType
  ]);

  const sendRenderData: () => void = useCallback(() => {
    runInWebView(webViewRef, `window.__update && window.__update(${renderJson});`);
  }, [webViewRef, renderJson]);

  useEffect(sendRenderData, [sendRenderData]);

  return { isKeyMissing: KAKAO_JS_KEY === "", html, renderJson, sendAfterLoad: sendRenderData };
}
