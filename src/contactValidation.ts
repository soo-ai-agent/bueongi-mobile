/**
 * 보호자(긴급 연락처) 입력 검증 — 온보딩 등록 단계와 긴급 연락처 화면이 공유한다.
 * 웹앱 `src/utils/contactValidation.ts`와 동일 규칙(순수 함수)을 네이티브로 이식했다:
 * 위급 시 실제 발신 가능한 번호만 등록되게 한다(숫자만 9~11자리, 한국 유선/휴대).
 */

/** ok=false ⇒ error 존재 불변식을 판별 유니온으로 드러낸다(호출부는 !ok 내로잉만으로 error를 안전하게 쓴다). */
export type ContactValidationResult =
  | { ok: true; name: string; phone: string }
  | { ok: false; name: string; phone: string; error: string };

export const PHONE_MIN_DIGITS: number = 9;
export const PHONE_MAX_DIGITS: number = 11;

export function validateContactInput(nameRaw: string, phoneRaw: string): ContactValidationResult {
  const name: string = nameRaw.trim();
  const phone: string = phoneRaw.trim();
  if (!name || !phone) {
    return { ok: false, name, phone, error: '이름과 전화번호를 모두 입력해 주세요.' };
  }
  const digits: string = phone.replace(/[^0-9]/g, '');
  if (digits.length < PHONE_MIN_DIGITS || digits.length > PHONE_MAX_DIGITS) {
    return { ok: false, name, phone, error: '올바른 전화번호를 입력해 주세요. (예: 010-1234-5678)' };
  }
  return { ok: true, name, phone };
}
