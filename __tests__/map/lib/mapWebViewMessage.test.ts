import { parseMapMessage } from "../../../src/map/lib/mapWebViewMessage";
import { MapWebViewMessageType } from "../../../src/map/enums/map";

describe("지도 문서가 올려보낸 메시지 읽기", () => {
  it("지도 로드 실패를 읽는다", () => {
    expect(parseMapMessage(JSON.stringify({ type: MapWebViewMessageType.MAP_LOAD_FAILED }))).toEqual({
      type: MapWebViewMessageType.MAP_LOAD_FAILED,
    });
  });

  it.each<[string, string]>([
    ["전화 걸기", "tel:021234567"],
    ["국가 번호가 붙은 전화 걸기", "tel:+8221234567"],
    ["카카오맵 검색", "https://map.kakao.com/?q=%EC%84%9C%EC%9A%B8%20GS25"],
  ])("지도 문서가 보내는 링크는 주소와 함께 읽는다: %s", (_caseName: string, url: string) => {
    expect(parseMapMessage(JSON.stringify({ type: MapWebViewMessageType.OPEN_LINK, url }))).toEqual({
      type: MapWebViewMessageType.OPEN_LINK, url,
    });
  });

  it.each<[string, string]>([
    ["다른 사이트", "https://example.com/"],
    ["카카오맵을 흉내 낸 호스트", "https://map.kakao.com.example.com/?q=a"],
    ["카카오맵의 검색이 아닌 주소", "https://map.kakao.com/link/to/1"],
    ["암호화되지 않은 카카오맵", "http://map.kakao.com/?q=a"],
    ["다른 앱을 여는 주소", "intent://scan/#Intent;scheme=zxing;end"],
    ["문자 보내기", "sms:01012345678"],
    ["번호가 없는 전화 걸기", "tel:"],
    ["숫자가 아닌 글자가 섞인 전화 걸기", "tel:021234567;ext=1"],
    ["스크립트", "javascript:alert(1)"],
  ])("지도 문서가 보내지 않는 링크는 열지 않는다: %s", (_caseName: string, url: string) => {
    expect(parseMapMessage(JSON.stringify({ type: MapWebViewMessageType.OPEN_LINK, url }))).toEqual({
      type: MapWebViewMessageType.UNRECOGNIZED,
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
    ["주소가 문자열이 아닌 링크 열기", JSON.stringify({ type: MapWebViewMessageType.OPEN_LINK, url: 1 })],
    ["주소가 없는 링크 열기", JSON.stringify({ type: MapWebViewMessageType.OPEN_LINK })],
    ["높이가 숫자가 아닌 카드 높이", JSON.stringify({ type: MapWebViewMessageType.MARKER_CARD_HEIGHT, height: "120" })],
    ["높이가 없는 카드 높이", JSON.stringify({ type: MapWebViewMessageType.MARKER_CARD_HEIGHT })],
  ])("지도 문서 밖에서 온 것처럼 모양이 안 맞으면 모르는 메시지로 돌린다: %s", (_caseName: string, raw: string) => {
    expect(parseMapMessage(raw)).toEqual({ type: MapWebViewMessageType.UNRECOGNIZED });
  });
});
