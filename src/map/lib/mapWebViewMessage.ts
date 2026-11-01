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
    candidate.type === MapWebViewMessageType.MARKER_CARD_HEIGHT &&
    typeof candidate.height === "number" &&
    Number.isFinite(candidate.height)
  ) {
    return { type: MapWebViewMessageType.MARKER_CARD_HEIGHT, height: candidate.height };
  }
  return null;
}
