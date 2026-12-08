import { MapWebViewMessageType } from "../enums/map";
import type { MapCenterPick, MapRoutePlace, MapWebViewMessage } from "../types/map";
import type { LatLng } from "../../common/types/types";

type ParsedJson = { isJson: false } | { isJson: true; value: unknown };

const UNRECOGNIZED_MESSAGE: MapWebViewMessage = { type: MapWebViewMessageType.UNRECOGNIZED };
const NOT_JSON: ParsedJson = { isJson: false };

function readJson(raw: string): ParsedJson {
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

function readRouteToMarkerMessage(message: object): MapWebViewMessage {
  if (!("place" in message) || !isRoutePlace(message.place)) {
    return UNRECOGNIZED_MESSAGE;
  }

  const { name, address, lat, lng }: MapRoutePlace = message.place;
  return { type: MapWebViewMessageType.ROUTE_TO_MARKER, place: { name, address, lat, lng } };
}

function readCenterPickMessage(message: object): MapWebViewMessage {
  if (!("center" in message) || !isCenterPick(message.center)) {
    return UNRECOGNIZED_MESSAGE;
  }

  const { lat, lng, address }: MapCenterPick = message.center;
  return { type: MapWebViewMessageType.CENTER_PICK, center: { lat, lng, address } };
}

function readPositionAddressMessage(message: object): MapWebViewMessage {
  if (!("address" in message) || typeof message.address !== "string") {
    return UNRECOGNIZED_MESSAGE;
  }
  return { type: MapWebViewMessageType.POSITION_ADDRESS, address: message.address };
}

function readMarkerCardHeightMessage(message: object): MapWebViewMessage {
  if (!("height" in message) || !isFiniteNumber(message.height)) {
    return UNRECOGNIZED_MESSAGE;
  }
  return { type: MapWebViewMessageType.MARKER_CARD_HEIGHT, height: message.height };
}

export function readMapMessage(raw: string): MapWebViewMessage {
  const parsed: ParsedJson = readJson(raw);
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
    return readRouteToMarkerMessage(message);
  }
  if (message.type === MapWebViewMessageType.CENTER_PICK) {
    return readCenterPickMessage(message);
  }
  if (message.type === MapWebViewMessageType.POSITION_ADDRESS) {
    return readPositionAddressMessage(message);
  }
  if (message.type === MapWebViewMessageType.MARKER_CARD_HEIGHT) {
    return readMarkerCardHeightMessage(message);
  }
  return UNRECOGNIZED_MESSAGE;
}
