export enum RouteSearchMessages {
  UNAVAILABLE = "지금은 경로 탐색이 안 돼요. 잠시 후에도 계속되면 관리자에게 문의해 주세요.",
  LOAD_FAILED = "경로를 불러올 수 없어요. 잠시 후 다시 시도해 주세요.",
  DESTINATION_INVALID = "목적지 위치를 확인할 수 없어요. 목적지를 다시 선택해 주세요.",
  NOT_FOUND = "목적지가 너무 멀거나, 이 근처에 도보 길 정보가 없어요.",
}

export enum SafetyPreference {
  SAFE = "safe",
}

export enum RouteSearchBasis {
  SAFE = "SAFE",
  MAIN_ROAD = "MAIN_ROAD",
}
