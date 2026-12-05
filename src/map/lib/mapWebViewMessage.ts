import { MapWebViewMessageType } from "../enums/map";
import type { MapWebViewMessage } from "../types/map";

/** WebView 는 지도 밖 출처의 postMessage 도 실어 나른다 — 모양이 안 맞으면 없음으로 돌린다. */
export function parseMapMessage(raw: string): MapWebViewMessage | null {
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof parsed !== "object" || parsed === null || !("type" in parsed)) {
    return null;
  }
  if (parsed.type === MapWebViewMessageType.MAP_LOAD_FAILED) {
    return { type: MapWebViewMessageType.MAP_LOAD_FAILED };
  }
  if (parsed.type === MapWebViewMessageType.OPEN_LINK && "url" in parsed && typeof parsed.url === "string") {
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
  return null;
}
