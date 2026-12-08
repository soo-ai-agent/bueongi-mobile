import { getNameHighlight } from "../../../src/place/lib/nameHighlight";

describe("장소 이름에서 검색어 강조", () => {
  it("검색어와 겹치는 부분을 가운데로 나눈다", () => {
    expect(getNameHighlight("망원역 1번 출구", "망원")).toEqual({ before: "", match: "망원", after: "역 1번 출구" });
    expect(getNameHighlight("Seoul Station", "station")).toEqual({ before: "Seoul ", match: "Station", after: "" });
  });

  it("겹치지 않거나 검색어가 없으면 이름을 그대로 둔다", () => {
    expect(getNameHighlight("망원시장", "합정")).toEqual({ before: "망원시장", match: "", after: "" });
    expect(getNameHighlight("망원시장", "")).toEqual({ before: "망원시장", match: "", after: "" });
  });
});
