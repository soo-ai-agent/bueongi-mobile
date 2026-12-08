import { MapWebViewMessageType } from "../enums/map";
import type { MapCenterPick, MapRoutePlace, MapWebViewMessage } from "../types/map";
import type { LatLng } from "../../common/types/types";

type ParsedJson = { isJson: false } | { isJson: true; value: unknown };

const UNRECOGNIZED_MESSAGE: MapWebViewMessage = { type: MapWebViewMessageType.UNRECOGNIZED };
const NOT_JSON: ParsedJson = { isJson: false };

function parseJson(raw: string): ParsedJson {
  try {
    const value: unknown = JSON.parse(raw);
    return { isJson: true, value };
  } catch {
    return NOT_JSON;
  }
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isPoint(value: unknown): value is LatLng {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  if (!("lat" in value) || !("lng" in value)) {
    return false;
  }
  return isFiniteNumber(value.lat) && isFiniteNumber(value.lng);
}

function isRoutePlace(place: unknown): place is MapRoutePlace {
  if (!isPoint(place)) {
    return false;
  }
  if (!("name" in place) || !("address" in place)) {
    return false;
  }

  const hasName: boolean = typeof place.name === "string" && place.name !== "";
  const hasAddress: boolean = typeof place.address === "string";
  return hasName && hasAddress;
}

function isCenterPick(center: unknown): center is MapCenterPick {
  if (!isPoint(center)) {
    return false;
  }
  if (!("address" in center)) {
    return false;
  }
  return typeof center.address === "string";
}

function routeToMarkerMessage(message: object): MapWebViewMessage {
  if (!("place" in message) || !isRoutePlace(message.place)) {
    return UNRECOGNIZED_MESSAGE;
  }

  const { name, address, lat, lng }: MapRoutePlace = message.place;
  return { type: MapWebViewMessageType.ROUTE_TO_MARKER, place: { name, address, lat, lng } };
}

function centerPickMessage(message: object): MapWebViewMessage {
  if (!("center" in message) || !isCenterPick(message.center)) {
    return UNRECOGNIZED_MESSAGE;
  }

  const { lat, lng, address }: MapCenterPick = message.center;
  return { type: MapWebViewMessageType.CENTER_PICK, center: { lat, lng, address } };
}

function positionAddressMessage(message: object): MapWebViewMessage {
  if (!("address" in message) || typeof message.address !== "string") {
    return UNRECOGNIZED_MESSAGE;
  }
  return { type: MapWebViewMessageType.POSITION_ADDRESS, address: message.address };
}

function markerCardHeightMessage(message: object): MapWebViewMessage {
  if (!("height" in message) || !isFiniteNumber(message.height)) {
    return UNRECOGNIZED_MESSAGE;
  }
  return { type: MapWebViewMessageType.MARKER_CARD_HEIGHT, height: message.height };
}

export function parseMapMessage(raw: string): MapWebViewMessage {
  const parsed: ParsedJson = parseJson(raw);
  if (!parsed.isJson) {
    return UNRECOGNIZED_MESSAGE;
  }

  const message: unknown = parsed.value;
  if (typeof message !== "object" || message === null || !("type" in message)) {
    return UNRECOGNIZED_MESSAGE;
  }

  if (message.type === MapWebViewMessageType.MAP_LOAD_FAILED) {
    return { type: MapWebViewMessageType.MAP_LOAD_FAILED };
  }
  if (message.type === MapWebViewMessageType.ROUTE_TO_MARKER) {
    return routeToMarkerMessage(message);
  }
  if (message.type === MapWebViewMessageType.CENTER_PICK) {
    return centerPickMessage(message);
  }
  if (message.type === MapWebViewMessageType.POSITION_ADDRESS) {
    return positionAddressMessage(message);
  }
  if (message.type === MapWebViewMessageType.MARKER_CARD_HEIGHT) {
    return markerCardHeightMessage(message);
  }
  return UNRECOGNIZED_MESSAGE;
}
