import { ConsentItemKey } from "../../../src/onboarding/enums/consent";
import {
  canAgreeConsent, isAllConsentChecked, toggleAllConsent, toggleConsent
} from "../../../src/onboarding/services/consent";

const REQUIRED_KEYS: ConsentItemKey[] = [ConsentItemKey.TERMS, ConsentItemKey.COLLECT, ConsentItemKey.PROVIDE];

describe("이용 동의", () => {
  it("필수 항목을 모두 고르면 선택 항목 없이도 동의할 수 있다", () => {
    expect(canAgreeConsent(REQUIRED_KEYS)).toBe(true);
    expect(isAllConsentChecked(REQUIRED_KEYS)).toBe(false);
  });

  it("필수 항목이 하나라도 빠지면 동의할 수 없다", () => {
    expect(canAgreeConsent([ConsentItemKey.TERMS, ConsentItemKey.COLLECT, ConsentItemKey.ADS])).toBe(false);
  });

  it("항목을 누르면 고르고, 다시 누르면 뺀다", () => {
    const checked: ConsentItemKey[] = toggleConsent([], ConsentItemKey.TERMS);

    expect(checked).toEqual([ConsentItemKey.TERMS]);
    expect(toggleConsent(checked, ConsentItemKey.TERMS)).toEqual([]);
  });

  it("전체 동의는 모두 고르고, 모두 골라져 있으면 모두 뺀다", () => {
    const all: ConsentItemKey[] = toggleAllConsent([ConsentItemKey.TERMS]);

    expect(isAllConsentChecked(all)).toBe(true);
    expect(toggleAllConsent(all)).toEqual([]);
  });
});
