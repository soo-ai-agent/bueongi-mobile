export enum RouteSearchMessages {
  UNAVAILABLE = "지금은 경로 탐색이 안 돼요. 잠시 후에도 계속되면 관리자에게 문의해 주세요.",
  LOAD_FAILED = "경로를 불러올 수 없어요. 잠시 후 다시 시도해 주세요.",
  NOT_FOUND = "경로를 찾지 못했어요. 잠시 후 다시 시도해 주세요.",
}

export enum SafetyPreference {
  BALANCED = "balanced",
  SAFE = "safe",
  SAFEST = "safest",
}
