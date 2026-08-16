import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import { MapWebViewMessageType } from "../enums/map";
import { KAKAO_JS_KEY } from "../lib/config";
import { buildKakaoMapHtml } from "../lib/kakaoMapHtml";
import type { MapMarker, MapWebViewMessage } from "../types/map";
import type { LatLng } from "../types/types";

export interface KakaoMapViewParams {
  center: LatLng;
  level: number;
  markers: MapMarker[];
  path: LatLng[];
  currentLocation: LatLng | undefined; // 위치 권한이 없거나 첫 측위 전이면 없음
  heading: number;
  poiCardTopInset: number;
  onPoiCardHeightChange: ((height: number) => void) | undefined; // 팝업에 맞춰 배너를 밀 화면만 넘기므로 없을 수 있음
}

export interface KakaoMapViewState {
  webViewRef: RefObject<WebView | null>;
  html: string;
  payload: string;
  headingEnabled: boolean;
  toggleHeading: () => void;
  moveToCurrentLocation: () => void;
  handleWebViewMessage: (event: WebViewMessageEvent) => void;
}

export function useKakaoMapView(params: KakaoMapViewParams): KakaoMapViewState {
  const webViewRef = useRef<WebView | null>(null);
  const [headingEnabled, setHeadingEnabled] = useState<boolean>(false);

  const html: string = useMemo<string>(
    function buildHtmlOnce(): string {
      return buildKakaoMapHtml(KAKAO_JS_KEY);
    },
    [],
  );

  const { center, level, markers, path, poiCardTopInset } = params;
  const payload: string = useMemo<string>(
    function buildRenderPayload(): string {
      return JSON.stringify({
        center,
        level,
        markers,
        path,
        poiCardTop: poiCardTopInset,
      });
    },
    [center, level, markers, path, poiCardTopInset],
  );

  useEffect(
    function pushPayloadToWebView(): void {
      runInWebView(webViewRef, `window.__update && window.__update(${payload});`);
    },
    [payload],
  );

  const { heading } = params;
  useEffect(
    function pushHeadingToWebView(): void {
      const mapHeading: number = headingEnabled ? heading : 0;
      runInWebView(
        webViewRef,
        `window.__setHeading && window.__setHeading(${mapHeading});`,
      );
    },
    [heading, headingEnabled],
  );

  const toggleHeading = useCallback(function toggleHeadingFollow(): void {
    setHeadingEnabled(function invert(enabled: boolean): boolean {
      return !enabled;
    });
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
    function receivePoiCardHeight(event: WebViewMessageEvent): void {
      if (!onPoiCardHeightChange) {
        return;
      }
      const message: MapWebViewMessage | null = parseMapMessage(
        event.nativeEvent.data,
      );
      if (!message || message.type !== MapWebViewMessageType.POI_CARD_HEIGHT) {
        return;
      }
      onPoiCardHeightChange(Math.max(0, message.height));
    },
    [onPoiCardHeightChange],
  );

  return {
    webViewRef,
    html,
    payload,
    headingEnabled,
    toggleHeading,
    moveToCurrentLocation,
    handleWebViewMessage,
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
  const candidate = parsed as Partial<MapWebViewMessage>;
  if (typeof candidate.type !== "string") {
    return null;
  }
  if (typeof candidate.height !== "number" || !Number.isFinite(candidate.height)) {
    return null;
  }
  return { type: candidate.type as MapWebViewMessageType, height: candidate.height };
}
