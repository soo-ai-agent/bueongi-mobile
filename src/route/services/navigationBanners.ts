import { ShareBannerMessages, ShareStatus } from "../../share/enums/share";
import { BannerTone, RouteBannerMessages } from "../enums/navigation";
import type { NavigationBanner } from "../types/navigation";

function shareBannersOf(shareStatus: ShareStatus): NavigationBanner[] {
  switch (shareStatus) {
    case ShareStatus.EXPIRED:
      return [{ tone: BannerTone.DANGER, text: ShareBannerMessages.EXPIRED }];
    case ShareStatus.FAILED:
      return [{ tone: BannerTone.DANGER, text: ShareBannerMessages.FAILED }];
    case ShareStatus.DELAYED:
      return [{ tone: BannerTone.WARNING, text: ShareBannerMessages.DELAYED }];
    case ShareStatus.PREPARING:
    case ShareStatus.OK:
      return [];
    default: {
      const unhandled: never = shareStatus;
      return unhandled;
    }
  }
}

export function navigationBannersOf(shareStatus: ShareStatus, hasRerouteFailed: boolean): NavigationBanner[] {
  const banners: NavigationBanner[] = shareBannersOf(shareStatus);
  if (hasRerouteFailed) {
    banners.push({ tone: BannerTone.DANGER, text: RouteBannerMessages.REROUTE_FAILED });
  }
  const isDanger = (banner: NavigationBanner): boolean => banner.tone === BannerTone.DANGER;
  return [...banners.filter(isDanger), ...banners.filter((banner: NavigationBanner): boolean => !isDanger(banner))];
}
