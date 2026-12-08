import { useState } from "react";
import { RouteSearchBasis } from "../enums/routeSearch";
import type { RouteSearchRequest } from "../types/routeComparison";

export interface RouteSearchBasisControl {
  searchRequest: RouteSearchRequest;
  searchByMainRoad: () => void;
}

const FIRST_REQUEST: RouteSearchRequest = { basis: RouteSearchBasis.SAFE, attempt: 0 };

/**
 * 경로 탐색 기준(안전, 큰길)을 갖고 있습니다.
 *
 * @returns 탐색 요청과 큰길 기준으로 다시 찾는 함수
 */
export function useRouteSearchBasis(): RouteSearchBasisControl {
  const [searchRequest, setSearchRequest] = useState<RouteSearchRequest>(FIRST_REQUEST);

  const searchByMainRoad = (): void => {
    setSearchRequest((previous: RouteSearchRequest): RouteSearchRequest => (
      { basis: RouteSearchBasis.MAIN_ROAD, attempt: previous.attempt + 1 }
    ));
  };

  return { searchRequest, searchByMainRoad };
}
