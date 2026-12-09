import { readStored, writeStored } from "../../common/api/deviceStorage";

const ONBOARDED_KEY: string = "bueongi-onboarded-v1";
const ONBOARDED_VALUE: string = "1";

export async function hasSeenOnboarding(): Promise<boolean> {
  try {
    const stored: string = await readStored(ONBOARDED_KEY);
    return stored === ONBOARDED_VALUE;
  } catch {
    return false;
  }
}

export async function markOnboardingSeen(): Promise<void> {
  try {
    await writeStored(ONBOARDED_KEY, ONBOARDED_VALUE);
  } catch {
    return;
  }
}
