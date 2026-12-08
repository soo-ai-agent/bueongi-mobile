import { OriginSource } from "../../common/enums/route";
import type { CarriedOrigin, RouteOrigin } from "../../common/types/types";
import { OriginLabel, OriginStatus } from "../enums/origin";
import type { OriginState } from "../types/origin";

export function pickOriginState(carriedOrigin: CarriedOrigin, gpsState: OriginState): OriginState {
  switch (carriedOrigin.source) {
    case OriginSource.NONE:
      return gpsState;
    case OriginSource.GPS:
    case OriginSource.CHOSEN:
      return { status: OriginStatus.READY, origin: carriedOrigin };
    default: {
      const unhandled: never = carriedOrigin;
      return unhandled;
    }
  }
}

export function getOriginName(origin: RouteOrigin): string {
  switch (origin.source) {
    case OriginSource.GPS:
      return OriginLabel.GPS;
    case OriginSource.CHOSEN:
      return origin.name;
    default: {
      const unhandled: never = origin;
      return unhandled;
    }
  }
}

export function getOriginLabel(originState: OriginState): string {
  switch (originState.status) {
    case OriginStatus.READY:
      return getOriginName(originState.origin);
    case OriginStatus.LOCATING:
    case OriginStatus.FAILED:
      return OriginLabel.NOT_READY;
    default: {
      const unhandled: never = originState;
      return unhandled;
    }
  }
}

export function makeCarriedOrigin(originState: OriginState): CarriedOrigin {
  switch (originState.status) {
    case OriginStatus.READY:
      return originState.origin;
    case OriginStatus.LOCATING:
    case OriginStatus.FAILED:
      return { source: OriginSource.NONE };
    default: {
      const unhandled: never = originState;
      return unhandled;
    }
  }
}
