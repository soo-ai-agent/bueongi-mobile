import { useState } from "react";
import { RouteSearchWay } from "../enums/routeSearch";
import type { RouteSearchRequest } from "../types/routeComparison";

export interface RouteSearchWayControl {
  searchRequest: RouteSearchRequest;
  findByMainRoad: () => void;
}

const FIRST_REQUEST: RouteSearchRequest = { way: RouteSearchWay.SAFE, tryCount: 0 };

/**
 * 경로 탐색 기준(안전, 큰길)을 갖고 있습니다.
 *
 * @returns 탐색 요청과 큰길 기준으로 다시 찾는 함수
 */
export function useRouteSearchWay(): RouteSearchWayControl {
  const [searchRequest, setSearchRequest] = useState<RouteSearchRequest>(FIRST_REQUEST);

  const findByMainRoad = (): void => {
    setSearchRequest((previous: RouteSearchRequest): RouteSearchRequest => (
      { way: RouteSearchWay.MAIN_ROAD, tryCount: previous.tryCount + 1 }
    ));
  };

  return { searchRequest, findByMainRoad };
}
