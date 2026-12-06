export const ROUTE_DETAIL_MAP_LEVEL: number = 3;

const NOTE_PREFIX: string = "ⓘ ";

export enum RouteDetailLabel {
  START = "안심귀가 시작",
  SPOTS_TITLE = "경로 주변 안심 시설",
  SAFEHOUSE_NOTE = "여성안심지킴이집은 지정된 거점일 뿐 영업시간 정보가 없어요. 방문 전 운영 여부를 확인해 주세요.",
}

export function spotTotalOf(total: number): string {
  return `총 ${total}개`;
}

export function noteOf(text: string): string {
  return `${NOTE_PREFIX}${text}`;
}

export function unscoredItemsNoticeOf(labels: string[]): string {
  return `이 지역은 ${labels.join("·")} 위치가 공공 데이터로 제공되지 않아, 나머지 시설만 안전 점수에 반영됐어요.`;
}

export function overlapTextOf(overlapPercent: number): string {
  return `이 경로의 ${overlapPercent}%가 지자체 안심귀갓길과 겹쳐요.`;
}

export function sourceBasedOnOf(sourceOrigin: string, sourceBasedOn: string): string {
  return `${sourceOrigin} · 기준 ${sourceBasedOn}`;
}
