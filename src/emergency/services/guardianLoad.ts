import { loadGuardians } from "../api/guardianStorage";
import type { GuardianLoad } from "../types/emergency";

export function loadGuardiansUntilCancelled(onLoaded: (loaded: GuardianLoad) => void): () => void {
  let isActive: boolean = true;
  void loadGuardians().then((loaded: GuardianLoad): void => {
    if (isActive) {
      onLoaded(loaded);
    }
  });
  return (): void => {
    isActive = false;
  };
}
