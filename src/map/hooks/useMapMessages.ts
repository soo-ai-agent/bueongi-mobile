import { useCallback } from "react";
import { Linking } from "react-native";
import type { WebViewMessageEvent } from "react-native-webview";
import { MapResultMessages, MapWebViewMessageType } from "../enums/map";
import { parseMapMessage } from "../lib/mapWebViewMessage";
import type { MapWebViewMessage } from "../types/map";
import { notify } from "../../common/lib/notify";

let hasNotifiedMapLoadFailureThisAppRun: boolean = false;

export function useMapMessages(
  onMarkerCardHeightChange: (height: number) => void,
): (event: WebViewMessageEvent) => void {
  return useCallback((event: WebViewMessageEvent) => {
    const message: MapWebViewMessage = parseMapMessage(event.nativeEvent.data);
    switch (message.type) {
      case MapWebViewMessageType.UNRECOGNIZED:
        return;
      case MapWebViewMessageType.MAP_LOAD_FAILED:
        if (!hasNotifiedMapLoadFailureThisAppRun) {
          hasNotifiedMapLoadFailureThisAppRun = true;
          notify.mapLoadFailed(MapResultMessages.LOAD_FAILED);
        }
        return;
      case MapWebViewMessageType.OPEN_LINK:
        void Linking.openURL(message.url).catch(() => notify.info(MapResultMessages.LINK_FAILED));
        return;
      case MapWebViewMessageType.MARKER_CARD_HEIGHT:
        onMarkerCardHeightChange(Math.max(0, message.height));
        return;
      default: {
        const unhandled: never = message;
        return unhandled;
      }
    }
  }, [onMarkerCardHeightChange]);
}
