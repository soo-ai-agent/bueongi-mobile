import { MapWebViewMessageType } from "../enums/map";
import type { MapCenterPick, MapRoutePlace, MapWebViewMessage } from "../types/map";

const UNRECOGNIZED_MESSAGE: MapWebViewMessage = { type: MapWebViewMessageType.UNRECOGNIZED };

function isRoutePlace(place: unknown): place is MapRoutePlace {
  return (
    typeof place === "object" && place !== null &&
    "name" in place && typeof place.name === "string" && place.name !== "" &&
    "address" in place && typeof place.address === "string" &&
    "lat" in place && typeof place.lat === "number" && Number.isFinite(place.lat) &&
    "lng" in place && typeof place.lng === "number" && Number.isFinite(place.lng)
  );
}

function isCenterPick(center: unknown): center is MapCenterPick {
  return (
    typeof center === "object" && center !== null &&
    "address" in center && typeof center.address === "string" &&
    "lat" in center && typeof center.lat === "number" && Number.isFinite(center.lat) &&
    "lng" in center && typeof center.lng === "number" && Number.isFinite(center.lng)
  );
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
  if (parsed.type === MapWebViewMessageType.ROUTE_TO_MARKER && "place" in parsed && isRoutePlace(parsed.place)) {
    const { name, address, lat, lng }: MapRoutePlace = parsed.place;
    return { type: MapWebViewMessageType.ROUTE_TO_MARKER, place: { name, address, lat, lng } };
  }
  if (parsed.type === MapWebViewMessageType.CENTER_PICK && "center" in parsed && isCenterPick(parsed.center)) {
    const { lat, lng, address }: MapCenterPick = parsed.center;
    return { type: MapWebViewMessageType.CENTER_PICK, center: { lat, lng, address } };
  }
  if (
    parsed.type === MapWebViewMessageType.POSITION_ADDRESS && "address" in parsed &&
    typeof parsed.address === "string"
  ) {
    return { type: MapWebViewMessageType.POSITION_ADDRESS, address: parsed.address };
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
