import { OriginSource } from "../../common/enums/route";
import type { GivenOrigin, RouteOrigin } from "../../common/types/types";
import { OriginLabel, OriginStatus } from "../enums/origin";
import type { OriginState } from "../types/origin";

export function pickOriginState(givenOrigin: GivenOrigin, gpsState: OriginState): OriginState {
  switch (givenOrigin.source) {
    case OriginSource.NONE:
      return gpsState;
    case OriginSource.GPS:
    case OriginSource.PICKED:
      return { status: OriginStatus.READY, origin: givenOrigin };
    default: {
      const missed: never = givenOrigin;
      return missed;
    }
  }
}

export function getOriginName(origin: RouteOrigin): string {
  switch (origin.source) {
    case OriginSource.GPS:
      return OriginLabel.GPS;
    case OriginSource.PICKED:
      return origin.name;
    default: {
      const missed: never = origin;
      return missed;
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
      const missed: never = originState;
      return missed;
    }
  }
}

export function makeGivenOrigin(originState: OriginState): GivenOrigin {
  switch (originState.status) {
    case OriginStatus.READY:
      return originState.origin;
    case OriginStatus.LOCATING:
    case OriginStatus.FAILED:
      return { source: OriginSource.NONE };
    default: {
      const missed: never = originState;
      return missed;
    }
  }
}
