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
  /** 이동 중이면 지도 부엉이가 날갯짓한다. */
  currentLocationMoving: boolean;
  /** 휴대폰이 향한 방위(도) — 부엉이 주위 삼각형이 이 방향을 가리킨다. */
  deviceHeadingDeg: number;
  /** 방향 삼각형을 그릴지 — 길안내처럼 방향이 필요한 화면만 켠다. */
  showHeadingIndicator: boolean;
  /** 부엉이 말풍선 — 빈 문자열이면 그리지 않는다. */
  currentLocationBubbleTitle: string;
  currentLocationBubbleText: string;
  heading: number;
  poiCardTopInset: number;
  /** 0 보다 크면 경로 전체가 이 높이(하단 시트) 위에 들어오게 지도를 맞춘다. 0 이면 center/level 을 쓴다. */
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

// 화면을 오갈 때마다 같은 Alert 가 반복되지 않게 세션당 1회만 알린다 — 지도 없이도 긴급 기능은 계속 쓸 수 있다.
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
  // 휴대폰 방향은 일부러 뺐다 — 초당 여러 번 바뀌어 매번 지도를 다시 그리게 된다(__setOwlDirection).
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

  /**
   * 문서 로드가 끝나면 payload 를 한 번 더 보낸다.
   * 콘텐츠 로드 전 주입(`__INITIAL__`)은 Android 에서 보장되지 않아, 그것만 믿으면 지도가 기본 중심
   * (서울)에 머문다. 위치가 계속 들어오는 화면은 다음 갱신이 덮어 주지만, 목적지 확인처럼 갱신이
   * 없는 정적 화면은 영영 그 자리였다.
   */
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
