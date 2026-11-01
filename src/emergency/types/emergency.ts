export interface Guardian {
  id: number;
  name: string;
  phone: string;
}

export type PrimaryGuardian = { isRegistered: false } | { isRegistered: true; guardian: Guardian };
