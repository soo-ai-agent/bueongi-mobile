import { IconName } from "../../common/enums/icon";
import { LocationPermissionLabel } from "../enums/locationPermission";

export interface LocationUse {
  icon: IconName;
  title: string;
  text: string;
}

export const LOCATION_USES: LocationUse[] = [
  { icon: IconName.PIN, title: LocationPermissionLabel.GUIDE_TITLE, text: LocationPermissionLabel.GUIDE_TEXT },
  { icon: IconName.SHARE, title: LocationPermissionLabel.SHARE_TITLE, text: LocationPermissionLabel.SHARE_TEXT },
];
