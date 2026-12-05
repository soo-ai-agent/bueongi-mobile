import { useCallback } from "react";
import { Linking } from "react-native";
import type { WebViewMessageEvent } from "react-native-webview";
import { MapResultMessages, MapWebViewMessageType } from "../enums/map";
import { parseMapMessage } from "../lib/mapWebViewMessage";
import type { MapWebViewMessage } from "../types/map";
import { notify } from "../../common/lib/notify";

// 지도가 여러 화면에서 거듭 떠도 앱 실행당 한 번만 알린다.
let hasNotifiedMapLoadFailure: boolean = false;

export function useMapMessages(
  onMarkerCardHeightChange: (height: number) => void,
): (event: WebViewMessageEvent) => void {
  return useCallback((event: WebViewMessageEvent) => {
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
