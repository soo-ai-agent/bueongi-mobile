import { useState } from "react";
import { saveConsent } from "../api/consentStorage";
import { ConsentItemKey } from "../enums/consent";
import { checkAdPersonalization } from "../services/adTracking";
import { canAgreeConsent, isAllConsentChecked, switchAllConsent, switchConsent } from "../services/consent";

export interface ConsentForm {
  checkedKeys: ConsentItemKey[];
  isAllChecked: boolean;
  canAgree: boolean;
  switchOne: (key: ConsentItemKey) => void;
  switchAll: () => void;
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

  const switchOne = (key: ConsentItemKey): void => {
    const toggled: ConsentItemKey[] = switchConsent(checkedKeys, key);
    setCheckedKeys(toggled);
  };

  const switchAll = (): void => {
    const toggled: ConsentItemKey[] = switchAllConsent(checkedKeys);
    setCheckedKeys(toggled);
  };

  const agree = async (): Promise<void> => {
    if (!canAgree) {
      return;
    }

    const isAdsAgreed: boolean = checkedKeys.includes(ConsentItemKey.ADS);
    await saveConsent(isAdsAgreed);
    await checkAdPersonalization();
    onAgree();
  };

  return { checkedKeys, isAllChecked: isAllConsentChecked(checkedKeys), canAgree, switchOne, switchAll, agree };
}
