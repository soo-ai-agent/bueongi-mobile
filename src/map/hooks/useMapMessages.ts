import { useCallback } from "react";
import type { WebViewMessageEvent } from "react-native-webview";
import { MapResultMessages, MapWebViewMessageType } from "../enums/map";
import { parseMapMessage } from "../lib/mapWebViewMessage";
import type { MapCenterPick, MapRoutePlace, MapWebViewMessage } from "../types/map";
import { notify } from "../../common/lib/notify";

let hasNotifiedMapLoadFailureThisAppRun: boolean = false;

function notifyMapLoadFailureOnce(): void {
  if (hasNotifiedMapLoadFailureThisAppRun) {
    return;
  }

  hasNotifiedMapLoadFailureThisAppRun = true;
  notify.mapLoadFailed(MapResultMessages.LOAD_FAILED);
}

export interface MapMessageHandlers {
  onMarkerCardHeightChange: (height: number) => void;
  onRouteToMarker: (place: MapRoutePlace) => void;
  onCenterPick: (center: MapCenterPick) => void;
  onPositionAddress: (address: string) => void;
}

/**
 * 지도 WebView 가 보낸 메시지를 종류별 핸들러로 넘깁니다.
 *
 * @param handlers 메시지 종류별 핸들러
 * @returns WebView 의 onMessage 에 넘길 함수
 */
export function useMapMessages(handlers: MapMessageHandlers): (event: WebViewMessageEvent) => void {
  const { onMarkerCardHeightChange, onRouteToMarker, onCenterPick, onPositionAddress }: MapMessageHandlers = handlers;
  return useCallback((event: WebViewMessageEvent) => {
    const message: MapWebViewMessage = parseMapMessage(event.nativeEvent.data);
    switch (message.type) {
      case MapWebViewMessageType.UNRECOGNIZED:
        return;
      case MapWebViewMessageType.MAP_LOAD_FAILED:
        notifyMapLoadFailureOnce();
        return;
      case MapWebViewMessageType.ROUTE_TO_MARKER:
        onRouteToMarker(message.place);
        return;
      case MapWebViewMessageType.CENTER_PICK:
        onCenterPick(message.center);
        return;
      case MapWebViewMessageType.POSITION_ADDRESS:
        onPositionAddress(message.address);
        return;
      case MapWebViewMessageType.MARKER_CARD_HEIGHT: {
        const height: number = Math.max(0, message.height);
        onMarkerCardHeightChange(height);
        return;
      }
      default: {
        const unhandled: never = message;
        return unhandled;
      }
    }
  }, [onMarkerCardHeightChange, onRouteToMarker, onCenterPick, onPositionAddress]);
}
