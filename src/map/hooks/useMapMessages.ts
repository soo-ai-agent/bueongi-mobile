import { useCallback } from "react";
import { Linking } from "react-native";
import type { WebViewMessageEvent } from "react-native-webview";
import { MapWebViewMessageType } from "../enums/map";
import { parseMapMessage } from "../lib/mapWebViewMessage";
import { notify } from "../../common/lib/notify";
import { MapResultMessages } from "../enums/map";
import type { MapWebViewMessage } from "../types/map";

// 지도가 여러 화면에서 거듭 떠도 앱 실행당 한 번만 알린다.
let hasNotifiedMapLoadFailure: boolean = false;

/** 지도 WebView 가 보내는 메시지 처리 하나만 책임진다. */
export function useMapMessages(
  onMarkerCardHeightChange: (height: number) => void,
): (event: WebViewMessageEvent) => void {
  return useCallback((event: WebViewMessageEvent): void => {
    const message: MapWebViewMessage | null = parseMapMessage(event.nativeEvent.data);
    if (!message) {
      return;
    }
    if (message.type === MapWebViewMessageType.MAP_LOAD_FAILED) {
      if (!hasNotifiedMapLoadFailure) {
        hasNotifiedMapLoadFailure = true;
        notify.mapLoadFailed(MapResultMessages.LOAD_FAILED);
      }
      return;
    }
    if (message.type === MapWebViewMessageType.OPEN_LINK) {
      void Linking.openURL(message.url).catch(() => notify.info(MapResultMessages.LINK_FAILED));
      return;
    }
    onMarkerCardHeightChange(Math.max(0, message.height));
  }, [onMarkerCardHeightChange]);
}
