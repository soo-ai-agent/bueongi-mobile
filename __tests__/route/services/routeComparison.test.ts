import { OriginSource, RouteType } from "../../../src/common/enums/route";
import type { RouteOption, RouteOrigin } from "../../../src/common/types/types";
import { OriginLabel, OriginStatus } from "../../../src/route/enums/origin";
import { getStartLabel } from "../../../src/route/enums/routeComparison";
import {
  getAlternativeRoutes, canRequestRouteTo, getComparisonOriginText, pickPreviewRoute, getRouteCards, getRouteTime,
  getSelectedRouteLabel
} from "../../../src/route/services/routeComparison";
import type { RouteCard } from "../../../src/route/types/routeComparison";

function routeOf(id: string, type: RouteType): RouteOption {
  return {
    id, name: id, time: "", dist: "", tags: [], type, path: [], steps: [], score: 0, markers: [],
    scoreDetail: { safePathOverlap: 0, unscoredItems: [] }, source: { basedOn: "", origin: "" }
  };
}

const SAFE: RouteOption = routeOf("safe", RouteType.SAFE);
const SAFE_ALTERNATIVE: RouteOption = routeOf("safe-2", RouteType.SAFE);

describe("미리 볼 경로 고르기", () => {
  it("경로가 없으면 고른 경로도 없다", () => {
    expect(pickPreviewRoute([], RouteType.SAFE)).toEqual({ hasRoute: false });
  });

  it("고른 종류의 경로가 여러 개면 첫 번째 것을 고르고, 카드도 그 하나만 활성으로 표시한다", () => {
    const cards: RouteCard[] = getRouteCards(
      [SAFE, SAFE_ALTERNATIVE],
      pickPreviewRoute([SAFE, SAFE_ALTERNATIVE], RouteType.SAFE),
    );

    expect(cards.map((card: RouteCard): boolean => card.isActive)).toEqual([true, false]);
  });

  it("고른 종류의 경로가 없으면 첫 번째 경로를 고른다", () => {
    expect(pickPreviewRoute([SAFE], RouteType.FAST)).toEqual({ hasRoute: true, route: SAFE });
  });
});

describe("경로를 요청할 수 있는 목적지인지", () => {
  it("목적지를 고르지 않았거나 좌표가 올바르지 않으면 요청하지 않는다", () => {
    expect(canRequestRouteTo({ isSelected: false })).toBe(false);
    expect(canRequestRouteTo({ isSelected: true, destination: { name: "집", address: "", lat: NaN, lng: 127 } }))
      .toBe(false);
    expect(canRequestRouteTo({ isSelected: true, destination: { name: "집", address: "", lat: 37.5, lng: 127 } }))
      .toBe(true);
  });
});

describe("경로 비교 화면 표시", () => {
  it("안심 경로에만 추천 표시를 붙인다", () => {
    const cards: RouteCard[] = getRouteCards([SAFE, routeOf("fast", RouteType.FAST)], { hasRoute: false });

    expect(cards.map((card: RouteCard): boolean => card.isRecommended)).toEqual([true, false]);
  });

  it("출발지가 정해졌을 때만 '에서'를 붙인다", () => {
    const origin: RouteOrigin = { source: OriginSource.CHOSEN, position: { lat: 37.6, lng: 127.1 }, name: "서울역" };

    expect(getComparisonOriginText({ status: OriginStatus.READY, origin })).toBe("서울역에서");
    expect(getComparisonOriginText({ status: OriginStatus.LOCATING })).toBe(OriginLabel.NOT_READY);
  });

  it("카드 이름과 출발 버튼은 경로 종류로 정한다", () => {
    const cards: RouteCard[] = getRouteCards([SAFE, routeOf("fast", RouteType.FAST)], { hasRoute: false });

    expect(cards.map((card: RouteCard): string => card.name)).toEqual(["안심", "빠른 길"]);
    expect(getStartLabel(RouteType.SAFE)).toBe("안심 경로로 출발");
    expect(getStartLabel(RouteType.FAST)).toBe("빠른 길로 출발");
  });

  it("걸리는 시간은 숫자와 '분'으로 나눈다", () => {
    expect(getRouteTime("15분")).toEqual({ value: "15", unit: "분" });
    expect(getRouteTime("")).toEqual({ value: "", unit: "" });
  });
});

describe("지도에 그릴 다른 경로", () => {
  const safe: RouteOption = { ...routeOf("safe", RouteType.SAFE), time: "15분" };
  const fast: RouteOption = { ...routeOf("fast", RouteType.FAST), time: "10분" };

  it("고른 경로는 빼고 나머지를 시간 배지와 함께 돌려준다", () => {
    expect(getAlternativeRoutes([safe, fast], { hasRoute: true, route: safe })).toEqual([
      { id: "fast", path: [], label: "10분" },
    ]);
    expect(getSelectedRouteLabel({ hasRoute: true, route: safe })).toBe("15분");
  });

  it("고른 경로가 없으면 배지 글자가 없다", () => {
    expect(getAlternativeRoutes([], { hasRoute: false })).toEqual([]);
    expect(getSelectedRouteLabel({ hasRoute: false })).toBe("");
  });
});
