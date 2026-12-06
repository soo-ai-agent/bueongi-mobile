import { PrimaryGuardianStatus } from "../../emergency/enums/emergency";
import type { PrimaryGuardian } from "../../emergency/types/emergency";
import { EmergencyLabel } from "../enums/emergencySheet";
import type { GuardianAction } from "../types/navigation";

export function guardianActionOf(
  primaryGuardian: PrimaryGuardian,
  callPhone: (phone: string) => Promise<void>,
  registerGuardian: () => void,
): GuardianAction {
  switch (primaryGuardian.status) {
    case PrimaryGuardianStatus.LOADING:
      return { isVisible: false, title: "", description: "", onPress: (): void => {} };
    case PrimaryGuardianStatus.NONE:
      return {
        isVisible: true, title: EmergencyLabel.REGISTER_GUARDIAN, description: EmergencyLabel.NO_GUARDIAN,
        onPress: registerGuardian
      };
    case PrimaryGuardianStatus.REGISTERED:
      return {
        isVisible: true, title: EmergencyLabel.CALL_GUARDIAN, description: primaryGuardian.guardian.name,
        onPress: (): void => void callPhone(primaryGuardian.guardian.phone)
      };
    default: {
      const unhandled: never = primaryGuardian;
      return unhandled;
    }
  }
}
