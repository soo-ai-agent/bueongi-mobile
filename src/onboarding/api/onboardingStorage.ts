import AsyncStorage from "@react-native-async-storage/async-storage";

const ONBOARDED_KEY: string = "bueongi-onboarded-v1";
const ONBOARDED_VALUE: string = "1";

export async function hasSeenOnboarding(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(ONBOARDED_KEY)) === ONBOARDED_VALUE;
  } catch {
    return false;
  }
}

export async function markOnboardingSeen(): Promise<void> {
  try {
    await AsyncStorage.setItem(ONBOARDED_KEY, ONBOARDED_VALUE);
  } catch {
    return;
  }
}
