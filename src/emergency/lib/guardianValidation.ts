export type GuardianValidationResult =
  | { isValid: true; name: string; phone: string }
  | { isValid: false; error: string };

const PHONE_MIN_DIGITS: number = 9;
const PHONE_MAX_DIGITS: number = 11;

/** tel: 스킴은 숫자와 +만 허용한다 — 하이픈·공백이 섞이면 기기에 따라 발신이 실패한다. */
export function sanitizePhone(phone: string): string {
  return phone.replace(/[^0-9+]/g, "");
}

export function validateGuardianInput(nameRaw: string, phoneRaw: string): GuardianValidationResult {
  const name: string = nameRaw.trim();
  const phone: string = phoneRaw.trim();
  if (!name || !phone) {
    return { isValid: false, error: "이름과 전화번호를 모두 입력해 주세요." };
  }
  const digits: string = phone.replace(/[^0-9]/g, "");
  if (digits.length < PHONE_MIN_DIGITS || digits.length > PHONE_MAX_DIGITS) {
    return { isValid: false, error: "올바른 전화번호를 입력해 주세요. (예: 010-1234-5678)" };
  }
  return { isValid: true, name, phone };
}
