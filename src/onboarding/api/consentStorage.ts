import { NOT_STORED, readStored, writeStored } from "../../common/api/deviceStorage";

const CONSENT_KEY: string = "bueongi-consent-v1";

interface StoredConsent {
  agreedAt: string;
  isAdsAgreed: boolean;
}

function hasAdsAgreement(value: unknown): boolean {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return "isAdsAgreed" in value && value.isAdsAgreed === true;
}

export async function hasAgreedConsent(): Promise<boolean> {
  try {
    const raw: string = await readStored(CONSENT_KEY);
    return raw !== NOT_STORED;
  } catch {
    return false;
  }
}

export async function hasAgreedToAds(): Promise<boolean> {
  try {
    const raw: string = await readStored(CONSENT_KEY);
    if (raw === NOT_STORED) {
      return false;
    }

    const consent: unknown = JSON.parse(raw);
    return hasAdsAgreement(consent);
  } catch {
    return false;
  }
}

export async function saveConsent(isAdsAgreed: boolean): Promise<boolean> {
  const consent: StoredConsent = { agreedAt: new Date().toISOString(), isAdsAgreed };

  try {
    const json: string = JSON.stringify(consent);
    await writeStored(CONSENT_KEY, json);
    return true;
  } catch {
    return false;
  }
}
