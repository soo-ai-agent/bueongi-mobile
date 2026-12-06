import { ConsentItemKey, ConsentLabel } from "../enums/consent";
import { CONSENT_ITEMS, type ConsentItem } from "../lib/consentItems";

export function isAllConsentChecked(checkedKeys: ConsentItemKey[]): boolean {
  return CONSENT_ITEMS.every((item) => checkedKeys.includes(item.key));
}

export function canAgreeConsent(checkedKeys: ConsentItemKey[]): boolean {
  return CONSENT_ITEMS.every((item) => !item.isRequired || checkedKeys.includes(item.key));
}

export function toggleConsent(checkedKeys: ConsentItemKey[], key: ConsentItemKey): ConsentItemKey[] {
  if (checkedKeys.includes(key)) {
    return checkedKeys.filter((checked) => checked !== key);
  }
  return [...checkedKeys, key];
}

export function toggleAllConsent(checkedKeys: ConsentItemKey[]): ConsentItemKey[] {
  if (isAllConsentChecked(checkedKeys)) {
    return [];
  }
  return CONSENT_ITEMS.map((item) => item.key);
}

export function consentTagOf(item: ConsentItem): string {
  return item.isRequired ? ConsentLabel.REQUIRED_TAG : ConsentLabel.OPTIONAL_TAG;
}
