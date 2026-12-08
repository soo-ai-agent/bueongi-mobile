import { ConsentItemKey, ConsentLabel } from "../enums/consent";
import { CONSENT_ITEMS, type ConsentItem } from "../lib/consentItems";

export function isAllConsentChecked(checkedKeys: ConsentItemKey[]): boolean {
  return CONSENT_ITEMS.every((item: ConsentItem) => checkedKeys.includes(item.key));
}

export function canAgreeConsent(checkedKeys: ConsentItemKey[]): boolean {
  return CONSENT_ITEMS.every((item: ConsentItem) => {
    if (!item.isRequired) {
      return true;
    }
    return checkedKeys.includes(item.key);
  });
}

export function toggleConsent(checkedKeys: ConsentItemKey[], key: ConsentItemKey): ConsentItemKey[] {
  if (checkedKeys.includes(key)) {
    return checkedKeys.filter((checked: ConsentItemKey) => checked !== key);
  }
  return [...checkedKeys, key];
}

export function toggleAllConsent(checkedKeys: ConsentItemKey[]): ConsentItemKey[] {
  if (isAllConsentChecked(checkedKeys)) {
    return [];
  }
  return CONSENT_ITEMS.map((item: ConsentItem) => item.key);
}

export function getConsentTag(item: ConsentItem): string {
  if (item.isRequired) {
    return ConsentLabel.REQUIRED_TAG;
  }
  return ConsentLabel.OPTIONAL_TAG;
}
