/**
 * 화면 이동 파라미터는 URL 검색 문자열로 실린다(Expo Router) — 객체는 JSON 문자열로
 * 감싸 나르고, 받는 쪽에서 되돌린다. 같은 키가 중복돼 배열로 오면 잘못된 진입이라 버린다.
 */
export function encodeRouteParam(value: object): string {
  return JSON.stringify(value);
}

export function decodeRouteParam<T>(value: string | string[] | undefined): T | undefined {
  if (typeof value !== "string" || value === "") {
    return undefined;
  }
  try {
    return JSON.parse(value) as T;
  } catch {
    return undefined;
  }
}
