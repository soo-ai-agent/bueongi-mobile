import type { GuardianLoadStatus } from "../enums/emergency";

export interface Guardian {
  id: number;
  name: string;
  phone: string;
}

export type PrimaryGuardian = { isRegistered: false; isLoading: boolean } | { isRegistered: true; guardian: Guardian };

export type GuardianLoad =
  | { status: GuardianLoadStatus.LOADED; guardians: Guardian[] }
  | { status: GuardianLoadStatus.UNREADABLE };
