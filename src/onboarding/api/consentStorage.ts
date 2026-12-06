import AsyncStorage from "@react-native-async-storage/async-storage";

const CONSENT_KEY: string = "bueongi-consent-v1";

interface StoredConsent {
  agreedAt: string;
  isAdsAgreed: boolean;
}

export async function hasAgreedConsent(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(CONSENT_KEY)) !== null;
  } catch {
    return false;
  }
}

export async function hasAgreedToAds(): Promise<boolean> {
  try {
    const raw: string | null = await AsyncStorage.getItem(CONSENT_KEY);
    if (raw === null) {
      return false;
    }
    const consent: Partial<StoredConsent> = JSON.parse(raw) as Partial<StoredConsent>;
    return consent.isAdsAgreed === true;
  } catch {
    return false;
  }
}

export async function saveConsent(isAdsAgreed: boolean): Promise<boolean> {
  const consent: StoredConsent = { agreedAt: new Date().toISOString(), isAdsAgreed };
  try {
    await AsyncStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    return true;
  } catch {
    return false;
  }
}
