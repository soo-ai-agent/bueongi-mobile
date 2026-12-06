import type { BannerTone } from "../enums/navigation";

export interface NavigationBanner {
  tone: BannerTone;
  text: string;
}

export interface RemainingDisplay {
  isAlmostThere: boolean;
  metaText: string;
}

export interface GuardianAction {
  title: string;
  description: string;
  onPress: () => void;
}
