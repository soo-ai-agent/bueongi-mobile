import type { ButtonVariant } from "../../common/enums/button";
import type { BannerTone } from "../enums/navigation";

export interface NavigationBanner {
  tone: BannerTone;
  text: string;
}

export interface RemainingDisplay {
  headline: string;
  metaText: string;
  arrivalConfirmTitle: string;
}

export interface GuardianAction {
  isVisible: boolean;
  title: string;
  description: string;
  onPress: () => void;
}

export interface ShareNotice {
  isShared: boolean;
  text: string;
  shareLabel: string;
  shareVariant: ButtonVariant;
}
