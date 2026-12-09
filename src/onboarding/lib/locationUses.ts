import { IconName } from "../../common/enums/icon";
import { LocationPermissionLabel } from "../enums/locationPermission";

export interface LocationUse {
  icon: IconName;
  title: string;
  text: string;
  strongText: string;
  textAfter: string;
}

export const LOCATION_USES: LocationUse[] = [
  {
    icon: IconName.PIN,
    title: LocationPermissionLabel.GUIDE_TITLE,
    text: LocationPermissionLabel.GUIDE_TEXT,
    strongText: "",
    textAfter: "",
  },
  {
    icon: IconName.LINK,
    title: LocationPermissionLabel.SHARE_TITLE,
    text: LocationPermissionLabel.SHARE_TEXT,
    strongText: LocationPermissionLabel.SHARE_STRONG_TEXT,
    textAfter: LocationPermissionLabel.SHARE_TEXT_AFTER,
  },
];
