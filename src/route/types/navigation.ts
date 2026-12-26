import type { BannerTone, ShareNoticeTone } from "../enums/navigation";

export interface NavigationBanner {
  tone: BannerTone;
  text: string;
}

export interface RemainingDisplay {
  headline: string;
  nearText: string;
  farArrivalTitle: string;
  awayText: string;
}

export interface ShareNotice {
  tone: ShareNoticeTone;
  text: string;
  shareLabel: string;
}
