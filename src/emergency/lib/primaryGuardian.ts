import { PrimaryGuardianStatus } from "../enums/emergency";
import type { Guardian, PrimaryGuardian } from "../types/emergency";

export const LOADING_GUARDIAN: PrimaryGuardian = { status: PrimaryGuardianStatus.LOADING };
export const NO_GUARDIAN: PrimaryGuardian = { status: PrimaryGuardianStatus.NONE };

export function toPrimaryGuardian(guardians: Guardian[]): PrimaryGuardian {
  if (guardians.length === 0) {
    return NO_GUARDIAN;
  }
  return { status: PrimaryGuardianStatus.REGISTERED, guardian: guardians[0] };
}
