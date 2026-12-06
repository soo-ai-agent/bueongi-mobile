import type { GuardianLoadStatus, PrimaryGuardianStatus } from "../enums/emergency";

export interface Guardian {
  id: number;
  name: string;
  phone: string;
}

export type PrimaryGuardian =
  | { status: PrimaryGuardianStatus.LOADING }
  | { status: PrimaryGuardianStatus.NONE }
  | { status: PrimaryGuardianStatus.REGISTERED; guardian: Guardian };

export type GuardianLoad =
  | { status: GuardianLoadStatus.LOADED; guardians: Guardian[] }
  | { status: GuardianLoadStatus.UNREADABLE };
