import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { Linking } from "react-native";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import { MapWebViewMessageType } from "../enums/map";
import { KAKAO_JS_KEY } from "../lib/config";
import { buildKakaoMapHtml } from "../lib/kakaoMapHtml";
import { notify } from "../lib/notify";
import { MapResultMessages } from "../enums/messages";
import type { MapMarker, MapRenderPayload, MapWebViewMessage } from "../types/map";
import type { LatLng } from "../types/types";

export interface KakaoMapViewParams {
  center: LatLng;
  level: number;
  markers: MapMarker[];
  path: LatLng[];
  currentLocation: LatLng | undefined; // 위치 권한이 없거나 첫 측위 전이면 없음
  currentLocationMoving: boolean;
  deviceHeadingDeg: number;
  showHeadingIndicator: boolean;
  currentLocationBubbleTitle: string;
  currentLocationBubbleText: string;
  heading: number;
  poiCardTopInset: number;
  fitPathBottomInset: number;
  onPoiCardHeightChange: ((height: number) => void) | undefined; // 팝업에 맞춰 배너를 밀 화면만 넘기므로 없을 수 있음
}

export interface KakaoMapViewState {
  webViewRef: RefObject<WebView | null>;
  /** WebView 로드 완료 시 payload 재전송(콘텐츠 로드 전 주입이 보장되지 않는 Android 대비). */
  handleWebViewLoadEnd: () => void;
  html: string;
  payload: string;
  headingEnabled: boolean;
  toggleHeading: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  moveToCurrentLocation: () => void;
  handleWebViewMessage: (event: WebViewMessageEvent) => void;
}

let mapLoadFailureNotified = false;

export function useKakaoMapView(params: KakaoMapViewParams): KakaoMapViewState {
  const webViewRef = useRef<WebView | null>(null);
  const [headingEnabled, setHeadingEnabled] = useState<boolean>(false);

  const html: string = useMemo<string>(function buildHtmlOnce(): string {
    return buildKakaoMapHtml(KAKAO_JS_KEY);
  }, []);

  const {
    center, level, markers, path, poiCardTopInset, fitPathBottomInset, currentLocationMoving,
    deviceHeadingDeg, showHeadingIndicator, currentLocationBubbleTitle, currentLocationBubbleText
  } = params;
  const payload: string = useMemo<string>(
    function buildRenderPayload(): string {
      const renderPayload: MapRenderPayload = {
        center, level, markers, path, poiCardTop: poiCardTopInset,
        fitBottom: fitPathBottomInset, fitTop: poiCardTopInset, moving: currentLocationMoving,
        showHeading: showHeadingIndicator, bubbleTitle: currentLocationBubbleTitle,
        bubbleText: currentLocationBubbleText
      };
      return JSON.stringify(renderPayload);
    },
    [
      center, level, markers, path, poiCardTopInset, fitPathBottomInset, currentLocationMoving,
      showHeadingIndicator, currentLocationBubbleTitle, currentLocationBubbleText
    ],
  );

  const pushPayload = useCallback(
    function sendPayloadToWebView(): void {
      runInWebView(webViewRef, `window.__update && window.__update(${payload});`);
    },
    [payload],
  );

  useEffect(pushPayload, [pushPayload]);

  const handleWebViewLoadEnd = useCallback(
    function resendPayloadOnLoad(): void {
      pushPayload();
    },
    [pushPayload],
  );

  useEffect(
    function pushOwlDirectionToWebView(): void {
      runInWebView(
        webViewRef,
        `window.__setOwlDirection && window.__setOwlDirection(${deviceHeadingDeg});`,
      );
    },
    [deviceHeadingDeg],
  );

  const { heading } = params;
  useEffect(
    function pushHeadingToWebView(): void {
      const mapHeading: number = headingEnabled ? heading : 0;
      runInWebView(webViewRef, `window.__setHeading && window.__setHeading(${mapHeading});`);
    },
    [heading, headingEnabled],
  );

  const toggleHeading = useCallback(function toggleHeadingFollow(): void {
    setHeadingEnabled(function invert(enabled: boolean): boolean {
      return !enabled;
    });
  }, []);

  const zoomIn = useCallback(function zoomMapIn(): void {
    runInWebView(webViewRef, `window.__zoomBy && window.__zoomBy(1);`);
  }, []);

  const zoomOut = useCallback(function zoomMapOut(): void {
    runInWebView(webViewRef, `window.__zoomBy && window.__zoomBy(-1);`);
  }, []);

  const { currentLocation } = params;
  const moveToCurrentLocation = useCallback(
    function centerOnCurrentLocation(): void {
      if (!currentLocation) {
        return;
      }
      runInWebView(
        webViewRef,
        `window.__centerOn && window.__centerOn(${JSON.stringify(currentLocation)});`,
      );
    },
    [currentLocation],
  );

  const { onPoiCardHeightChange } = params;
  const handleWebViewMessage = useCallback(
    function receiveMapMessage(event: WebViewMessageEvent): void {
      const message: MapWebViewMessage | null = parseMapMessage(event.nativeEvent.data);
      if (!message) {
        return;
      }
      if (message.type === MapWebViewMessageType.MAP_LOAD_FAILED) {
        if (!mapLoadFailureNotified) {
          mapLoadFailureNotified = true;
          notify.mapLoadFailed(MapResultMessages.LOAD_FAILED);
        }
        return;
      }
      if (message.type === MapWebViewMessageType.OPEN_LINK) {
        void Linking.openURL(message.url).catch(function notifyOpenFailure(): void {
          notify.info(MapResultMessages.LINK_FAILED);
        });
        return;
      }
      onPoiCardHeightChange?.(Math.max(0, message.height));
    },
    [onPoiCardHeightChange],
  );

  return {
    webViewRef, html, payload, headingEnabled, toggleHeading, zoomIn, zoomOut,
    moveToCurrentLocation, handleWebViewMessage, handleWebViewLoadEnd
  };
}

function runInWebView(ref: RefObject<WebView | null>, script: string): void {
  ref.current?.injectJavaScript(`${script} true;`);
}

/** WebView 는 지도 밖 출처의 postMessage 도 실어 나른다 — 모양이 안 맞으면 없음으로 돌린다. */
function parseMapMessage(raw: string): MapWebViewMessage | null {
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof parsed !== "object" || parsed === null) {
    return null;
  }
  const candidate = parsed as { type?: unknown; height?: unknown; url?: unknown };
  if (candidate.type === MapWebViewMessageType.MAP_LOAD_FAILED) {
    return { type: MapWebViewMessageType.MAP_LOAD_FAILED };
  }
  if (candidate.type === MapWebViewMessageType.OPEN_LINK && typeof candidate.url === "string") {
    return { type: MapWebViewMessageType.OPEN_LINK, url: candidate.url };
  }
  if (
    candidate.type === MapWebViewMessageType.POI_CARD_HEIGHT &&
    typeof candidate.height === "number" &&
    Number.isFinite(candidate.height)
  ) {
    return { type: MapWebViewMessageType.POI_CARD_HEIGHT, height: candidate.height };
  }
  return null;
}
