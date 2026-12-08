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

/**
 * 약관 동의 체크 상태를 갖고, 동의를 저장합니다.
 *
 * @param onAgree 저장이 끝나면 부를 함수
 * @returns 체크된 항목, 전체 선택 여부, 동의 가능 여부와 조작 함수
 */
export function useConsentForm(onAgree: () => void): ConsentForm {
  const [checkedKeys, setCheckedKeys] = useState<ConsentItemKey[]>([]);
  const canAgree: boolean = canAgreeConsent(checkedKeys);

  const toggle = (key: ConsentItemKey): void => {
    const toggled: ConsentItemKey[] = toggleConsent(checkedKeys, key);
    setCheckedKeys(toggled);
  };

  const toggleAll = (): void => {
    const toggled: ConsentItemKey[] = toggleAllConsent(checkedKeys);
    setCheckedKeys(toggled);
  };

  const agree = async (): Promise<void> => {
    if (!canAgree) {
      return;
    }

    const isAdsAgreed: boolean = checkedKeys.includes(ConsentItemKey.ADS);
    await saveConsent(isAdsAgreed);
    await syncAdPersonalization();
    onAgree();
  };

  return { checkedKeys, isAllChecked: isAllConsentChecked(checkedKeys), canAgree, toggle, toggleAll, agree };
}
