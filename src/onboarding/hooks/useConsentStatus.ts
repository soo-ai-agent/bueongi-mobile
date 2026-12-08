import { useEffect, useState } from "react";
import { hasAgreedConsent } from "../api/consentStorage";
import { ConsentStatus } from "../enums/consent";

function getConsentStatus(hasAgreed: boolean): ConsentStatus {
  if (hasAgreed) {
    return ConsentStatus.AGREED;
  }
  return ConsentStatus.REQUIRED;
}

/**
 * 약관에 이미 동의했는지 저장소에서 읽습니다.
 *
 * @returns 확인 중, 동의함, 동의 필요 중 하나
 */
export function useConsentStatus(): ConsentStatus {
  const [consentStatus, setConsentStatus] = useState<ConsentStatus>(ConsentStatus.CHECKING);

  useEffect(() => {
    void hasAgreedConsent().then((hasAgreed: boolean) => {
      const status: ConsentStatus = getConsentStatus(hasAgreed);
      setConsentStatus(status);
    });
  }, []);

  return consentStatus;
}
