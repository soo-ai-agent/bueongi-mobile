import { parseMapMessage } from "../../../src/map/lib/mapWebViewMessage";
import { MapWebViewMessageType } from "../../../src/map/enums/map";

describe("지도 문서가 올려보낸 메시지 읽기", () => {
  it("지도 로드 실패를 읽는다", () => {
    expect(parseMapMessage(JSON.stringify({ type: MapWebViewMessageType.MAP_LOAD_FAILED }))).toEqual({
      type: MapWebViewMessageType.MAP_LOAD_FAILED,
    });
  });

  it("길안내할 시설은 이름·주소·좌표만 골라 읽는다", () => {
    const place: Record<string, unknown> = { name: "GS25", address: "서울 강남구", lat: 37.5, lng: 127, extra: "x" };

    expect(parseMapMessage(JSON.stringify({ type: MapWebViewMessageType.ROUTE_TO_MARKER, place }))).toEqual({
      type: MapWebViewMessageType.ROUTE_TO_MARKER, place: { name: "GS25", address: "서울 강남구", lat: 37.5, lng: 127 },
    });
  });

  it("지도 가운데는 좌표와 주소만 골라 읽는다", () => {
    const center: Record<string, unknown> = { lat: 37.5, lng: 127, address: "", extra: "x" };

    expect(parseMapMessage(JSON.stringify({ type: MapWebViewMessageType.CENTER_PICK, center }))).toEqual({
      type: MapWebViewMessageType.CENTER_PICK, center: { lat: 37.5, lng: 127, address: "" },
    });
  });

  it("현재 위치 주소를 읽는다", () => {
    expect(parseMapMessage(JSON.stringify({ type: MapWebViewMessageType.POSITION_ADDRESS, address: "서울" }))).toEqual({
      type: MapWebViewMessageType.POSITION_ADDRESS, address: "서울",
    });
  });

  it("시설 카드 높이는 숫자와 함께 읽는다", () => {
    expect(parseMapMessage(JSON.stringify({ type: MapWebViewMessageType.MARKER_CARD_HEIGHT, height: 120 }))).toEqual({
      type: MapWebViewMessageType.MARKER_CARD_HEIGHT, height: 120,
    });
  });

  it.each<[string, string]>([
    ["JSON 이 아닌 문자열", "not json"],
    ["객체가 아닌 값", "3"],
    ["null", "null"],
    ["type 이 없는 객체", JSON.stringify({ url: "tel:021234567" })],
    ["모르는 type", JSON.stringify({ type: "somethingElse" })],
    ["시설이 없는 길안내", JSON.stringify({ type: MapWebViewMessageType.ROUTE_TO_MARKER })],
    ["이름이 빈 길안내", JSON.stringify({
      type: MapWebViewMessageType.ROUTE_TO_MARKER, place: { name: "", address: "", lat: 37.5, lng: 127 },
    })],
    ["좌표가 숫자가 아닌 길안내", JSON.stringify({
      type: MapWebViewMessageType.ROUTE_TO_MARKER, place: { name: "GS25", address: "", lat: "37.5", lng: 127 },
    })],
    ["높이가 숫자가 아닌 카드 높이", JSON.stringify({ type: MapWebViewMessageType.MARKER_CARD_HEIGHT, height: "120" })],
    ["좌표가 없는 지도 가운데", JSON.stringify({ type: MapWebViewMessageType.CENTER_PICK, center: { address: "" } })],
    ["주소가 글자가 아닌 현재 위치 주소", JSON.stringify({ type: MapWebViewMessageType.POSITION_ADDRESS, address: 1 })],
    ["높이가 없는 카드 높이", JSON.stringify({ type: MapWebViewMessageType.MARKER_CARD_HEIGHT })],
  ])("지도 문서 밖에서 온 것처럼 모양이 안 맞으면 모르는 메시지로 돌린다: %s", (_caseName: string, raw: string) => {
    expect(parseMapMessage(raw)).toEqual({ type: MapWebViewMessageType.UNRECOGNIZED });
  });
});
