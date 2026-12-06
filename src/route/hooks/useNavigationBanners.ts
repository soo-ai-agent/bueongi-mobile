import { useMemo } from "react";
import type { ShareStatus } from "../../share/enums/share";
import { navigationBannersOf } from "../services/navigationBanners";
import type { NavigationBanner } from "../types/navigation";

export function useNavigationBanners(shareStatus: ShareStatus, hasRerouteFailed: boolean): NavigationBanner[] {
  return useMemo<NavigationBanner[]>(
    (): NavigationBanner[] => navigationBannersOf(shareStatus, hasRerouteFailed),
    [shareStatus, hasRerouteFailed],
  );
}
