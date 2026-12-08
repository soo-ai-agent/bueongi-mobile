import { useMemo } from "react";
import type { ShareStatus } from "../../share/enums/share";
import { getNavigationBanners } from "../services/navigationBanners";
import type { NavigationBanner } from "../types/navigation";

/**
 * 공유 상태와 재탐색 실패 여부로 안내 화면의 배너를 정합니다.
 *
 * @param shareStatus 위치 공유 상태
 * @param hasRerouteFailed 재탐색에 실패했는지
 * @returns 보일 배너 목록
 */
export function useNavigationBanners(shareStatus: ShareStatus, hasRerouteFailed: boolean): NavigationBanner[] {
  return useMemo<NavigationBanner[]>(
    (): NavigationBanner[] => getNavigationBanners(shareStatus, hasRerouteFailed),
    [shareStatus, hasRerouteFailed],
  );
}
