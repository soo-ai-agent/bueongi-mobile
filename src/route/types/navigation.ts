import type { MapMarkerType } from "../../common/enums/map";
import type { BannerTone, ShareNoticeTone } from "../enums/navigation";

export interface NavigationBanner {
  tone: BannerTone;
  text: string;
}

export interface RemainingDisplay {
  headline: string;
  informationText: string;
  nearText: string;
  farArrivalTitle: string;
  awayText: string;
}

export interface ShareNotice {
  tone: ShareNoticeTone;
  text: string;
  shareLabel: string;
}

export interface SafetySpotChip {
  type: MapMarkerType;
  label: string;
  countText: string;
  isUnknown: boolean;
}

export interface SafetySpotChips {
  chips: SafetySpotChip[];
  unknownNotice: string;
}
