import { IconName } from "../../common/enums/icon";
import { AdTrackingLabel } from "../enums/adTracking";

export interface AdTrackingPoint {
  icon: IconName;
  text: string;
}

export const AD_TRACKING_POINTS: AdTrackingPoint[] = [
  { icon: IconName.DIAMOND, text: AdTrackingLabel.POINT_FREE },
  { icon: IconName.CHECK, text: AdTrackingLabel.POINT_CHOICE },
  { icon: IconName.SHIELD_OUTLINE, text: AdTrackingLabel.POINT_GUIDE },
];
