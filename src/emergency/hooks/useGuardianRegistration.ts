import { notify } from "../../common/lib/notify";
import { addContact, MAX_CONTACTS } from "../api/contactStorage";
import { AddContactResult, ContactResultMessages, guardianLimitMessage } from "../enums/emergency";
import { validateContactInput } from "../lib/contactValidation";

export interface GuardianRegistration {
  registerGuardian: (name: string, phone: string) => Promise<void>;
}

export function useGuardianRegistration(onRegistered: () => void): GuardianRegistration {
  const registerGuardian = async (name: string, phone: string): Promise<void> => {
    const valid = validateContactInput(name, phone);
    if (!valid.ok) {
      notify.info(valid.error);
      return;
    }
    const result = await addContact(valid.name, valid.phone);
    if (result.result === AddContactResult.LIMIT_EXCEEDED) {
      notify.info(guardianLimitMessage(MAX_CONTACTS));
      return;
    }
    if (result.result === AddContactResult.ADDED_NOT_PERSISTED) {
      notify.info(ContactResultMessages.GUARDIAN_ADD_NOT_PERSISTED);
    }
    onRegistered();
  };

  return { registerGuardian };
}
