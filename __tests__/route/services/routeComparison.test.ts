import { RouteType } from "../../../src/common/enums/route";
import type { RouteOption } from "../../../src/common/types/types";
import { pickPreviewRoute, routeCardsOf } from "../../../src/route/services/routeComparison";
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
    const cards: RouteCard[] = routeCardsOf(
      [SAFE, SAFE_ALTERNATIVE],
      pickPreviewRoute([SAFE, SAFE_ALTERNATIVE], RouteType.SAFE),
    );

    expect(cards.map((card: RouteCard): boolean => card.isActive)).toEqual([true, false]);
  });

  it("고른 종류의 경로가 없으면 첫 번째 경로를 고른다", () => {
    expect(pickPreviewRoute([SAFE], RouteType.FAST)).toEqual({ hasRoute: true, route: SAFE });
  });
});
