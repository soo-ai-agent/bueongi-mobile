import { UserLocationStatus } from "../../common/enums/location";
import { OriginSource } from "../../common/enums/route";
import type { GivenOrigin, UserLocation } from "../../common/types/types";

export function makeGpsOrigin(userLocation: UserLocation): GivenOrigin {
  switch (userLocation.status) {
    case UserLocationStatus.LOCATED:
      return { source: OriginSource.GPS, position: userLocation.position };
    case UserLocationStatus.WAITING:
    case UserLocationStatus.FAILED:
      return { source: OriginSource.NONE };
    default: {
      const missed: never = userLocation;
      return missed;
    }
  }
}
