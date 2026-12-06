import { useState } from "react";
import { saveConsent } from "../api/consentStorage";
import { ConsentItemKey } from "../enums/consent";
import { syncAdPersonalization } from "../services/adTracking";
import { canAgreeConsent, isAllConsentChecked, toggleAllConsent, toggleConsent } from "../services/consent";

export interface ConsentForm {
  checkedKeys: ConsentItemKey[];
  isAllChecked: boolean;
  canAgree: boolean;
  toggle: (key: ConsentItemKey) => void;
  toggleAll: () => void;
  agree: () => Promise<void>;
}

export function useConsentForm(onAgree: () => void): ConsentForm {
  const [checkedKeys, setCheckedKeys] = useState<ConsentItemKey[]>([]);
  const canAgree: boolean = canAgreeConsent(checkedKeys);

  const toggle = (key: ConsentItemKey): void => setCheckedKeys(toggleConsent(checkedKeys, key));

  const toggleAll = (): void => setCheckedKeys(toggleAllConsent(checkedKeys));

  const agree = async (): Promise<void> => {
    if (!canAgree) {
      return;
    }
    await saveConsent(checkedKeys.includes(ConsentItemKey.ADS));
    await syncAdPersonalization();
    onAgree();
  };

  return { checkedKeys, isAllChecked: isAllConsentChecked(checkedKeys), canAgree, toggle, toggleAll, agree };
}
