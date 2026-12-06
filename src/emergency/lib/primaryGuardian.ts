import type { Guardian, PrimaryGuardian } from "../types/emergency";

export const LOADING_GUARDIAN: PrimaryGuardian = { isRegistered: false, isLoading: true };
export const NO_GUARDIAN: PrimaryGuardian = { isRegistered: false, isLoading: false };

export function toPrimaryGuardian(guardians: Guardian[]): PrimaryGuardian {
  if (guardians.length === 0) {
    return NO_GUARDIAN;
  }
  return { isRegistered: true, guardian: guardians[0] };
}
