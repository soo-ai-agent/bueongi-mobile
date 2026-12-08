import { IconName } from "../../common/enums/icon";
import { LocationPermissionLabel } from "../enums/locationPermission";

export interface LocationUse {
  icon: IconName;
  title: string;
  text: string;
  emphasis: string;
  textAfter: string;
}

export const LOCATION_USES: LocationUse[] = [
  {
    icon: IconName.PIN,
    title: LocationPermissionLabel.GUIDE_TITLE,
    text: LocationPermissionLabel.GUIDE_TEXT,
    emphasis: "",
    textAfter: "",
  },
  {
    icon: IconName.LINK,
    title: LocationPermissionLabel.SHARE_TITLE,
    text: LocationPermissionLabel.SHARE_TEXT,
    emphasis: LocationPermissionLabel.SHARE_EMPHASIS,
    textAfter: LocationPermissionLabel.SHARE_TEXT_AFTER,
  },
];
