import { GuardianValidationMessages } from "../enums/emergency";

export type GuardianValidationResult =
  | { isValid: true; name: string; phone: string }
  | { isValid: false; error: GuardianValidationMessages };

const PHONE_MIN_DIGITS: number = 9;
const PHONE_MAX_DIGITS: number = 11;
const CHARACTERS_TEL_SCHEME_REJECTS: RegExp = /[^0-9+]/g;
const KOREA_COUNTRY_CODE: RegExp = /^\+82[\s-]*0?/;
const NON_DIGITS: RegExp = /[^0-9]/g;

export function sanitizePhone(phone: string): string {
  return phone.replace(CHARACTERS_TEL_SCHEME_REJECTS, "");
}

export function validateGuardianInput(nameRaw: string, phoneRaw: string): GuardianValidationResult {
  const name: string = nameRaw.trim();
  const phone: string = phoneRaw.trim();
  if (!name || !phone) {
    return { isValid: false, error: GuardianValidationMessages.NAME_AND_PHONE_REQUIRED };
  }
  const digits: string = phone.replace(KOREA_COUNTRY_CODE, "0").replace(NON_DIGITS, "");
  if (digits.length < PHONE_MIN_DIGITS || digits.length > PHONE_MAX_DIGITS) {
    return { isValid: false, error: GuardianValidationMessages.PHONE_INVALID };
  }
  return { isValid: true, name, phone };
}
