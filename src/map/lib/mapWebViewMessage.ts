import { MapWebViewMessageType } from "../enums/map";
import type { MapWebViewMessage } from "../types/map";

const UNRECOGNIZED_MESSAGE: MapWebViewMessage = { type: MapWebViewMessageType.UNRECOGNIZED };
const PHONE_CALL_URL: RegExp = /^tel:[0-9+]+$/;
const KAKAO_MAP_SEARCH_URL_PREFIX: string = "https://map.kakao.com/?q=";

function isLinkSentByMapDocument(url: string): boolean {
  return PHONE_CALL_URL.test(url) || url.startsWith(KAKAO_MAP_SEARCH_URL_PREFIX);
}

export function parseMapMessage(raw: string): MapWebViewMessage {
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return UNRECOGNIZED_MESSAGE;
  }
  if (typeof parsed !== "object" || parsed === null || !("type" in parsed)) {
    return UNRECOGNIZED_MESSAGE;
  }
  if (parsed.type === MapWebViewMessageType.MAP_LOAD_FAILED) {
    return { type: MapWebViewMessageType.MAP_LOAD_FAILED };
  }
  if (
    parsed.type === MapWebViewMessageType.OPEN_LINK &&
    "url" in parsed &&
    typeof parsed.url === "string" &&
    isLinkSentByMapDocument(parsed.url)
  ) {
    return { type: MapWebViewMessageType.OPEN_LINK, url: parsed.url };
  }
  if (
    parsed.type === MapWebViewMessageType.MARKER_CARD_HEIGHT &&
    "height" in parsed &&
    typeof parsed.height === "number" &&
    Number.isFinite(parsed.height)
  ) {
    return { type: MapWebViewMessageType.MARKER_CARD_HEIGHT, height: parsed.height };
  }
  return UNRECOGNIZED_MESSAGE;
}
