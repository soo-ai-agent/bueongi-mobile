import type { Guardian, PrimaryGuardian } from "../types/emergency";

export const NO_GUARDIAN: PrimaryGuardian = { isRegistered: false };

/** 목록의 첫 번째가 대표 보호자다 — 비어 있으면 미등록 상태를 돌려준다. */
export function toPrimaryGuardian(guardians: Guardian[]): PrimaryGuardian {
  if (guardians.length === 0) {
    return NO_GUARDIAN;
  }
  return { isRegistered: true, guardian: guardians[0] };
}
