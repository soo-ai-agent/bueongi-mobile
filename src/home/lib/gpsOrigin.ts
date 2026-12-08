import { UserLocationStatus } from "../../common/enums/location";
import { OriginSource } from "../../common/enums/route";
import type { CarriedOrigin, UserLocation } from "../../common/types/types";

export function makeGpsOrigin(userLocation: UserLocation): CarriedOrigin {
  switch (userLocation.status) {
    case UserLocationStatus.LOCATED:
      return { source: OriginSource.GPS, position: userLocation.position };
    case UserLocationStatus.WAITING:
    case UserLocationStatus.FAILED:
      return { source: OriginSource.NONE };
    default: {
      const unhandled: never = userLocation;
      return unhandled;
    }
  }
}
