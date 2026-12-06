import { Linking } from "react-native";
import { notify } from "../../common/lib/notify";
import { EmergencyLabel } from "../enums/emergency";

const EMERGENCY_CALL_URL: string = "tel:112";

export function useCall112(): () => Promise<void> {
  return async (): Promise<void> => {
    try {
      await Linking.openURL(EMERGENCY_CALL_URL);
    } catch {
      notify.callFailed(EmergencyLabel.CALL_FAILED);
    }
  };
}
