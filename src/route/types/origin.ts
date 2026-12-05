import type { RouteOrigin } from "../../common/types/types";
import type { OriginStatus } from "../enums/origin";

export type OriginState =
  | { status: OriginStatus.LOCATING }
  | { status: OriginStatus.READY; origin: RouteOrigin }
  | { status: OriginStatus.FAILED; message: string };
