import { useEffect, useState } from "react";
import { hasAgreedConsent } from "../api/consentStorage";
import { ConsentStatus } from "../enums/consent";

export function useConsentStatus(): ConsentStatus {
  const [consentStatus, setConsentStatus] = useState<ConsentStatus>(ConsentStatus.CHECKING);

  useEffect(() => {
    void hasAgreedConsent().then((hasAgreed) => {
      setConsentStatus(hasAgreed ? ConsentStatus.AGREED : ConsentStatus.REQUIRED);
    });
  }, []);

  return consentStatus;
}
