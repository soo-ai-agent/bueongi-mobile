import type { RouteOption } from "../../common/types/types";

export function hasSafetyScore(option: RouteOption): boolean {
  return option.score > 0;
}
