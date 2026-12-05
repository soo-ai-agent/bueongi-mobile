import { Linking } from "react-native";
import { notify } from "../../common/lib/notify";
import { EmergencyResultMessages } from "../enums/emergency";
import { sanitizePhone } from "../lib/guardianValidation";

export interface PhoneCall {
  callPhone: (phone: string) => Promise<void>;
}

export function usePhoneCall(): PhoneCall {
  const callPhone = async (phone: string): Promise<void> => {
    try {
      await Linking.openURL(`tel:${sanitizePhone(phone)}`);
    } catch {
      notify.callFailed(EmergencyResultMessages.CALL_FAILED);
    }
  };

  return { callPhone };
}
