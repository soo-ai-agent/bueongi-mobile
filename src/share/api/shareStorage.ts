import AsyncStorage from "@react-native-async-storage/async-storage";
import type { CreateShareResponse } from "../types/share";
import { isShareExpired } from "./share";

const ACTIVE_SHARE_KEY: string = "bueongi-active-share-v1";

export async function loadActiveShare(): Promise<CreateShareResponse | undefined> {
  try {
    const raw: string | null = await AsyncStorage.getItem(ACTIVE_SHARE_KEY);
    if (!raw) {
      return undefined;
    }
    const share: CreateShareResponse = JSON.parse(raw);
    if (isShareExpired(share)) {
      return undefined;
    }
    return share;
  } catch {
    return undefined;
  }
}
export async function saveActiveShare(share: CreateShareResponse): Promise<boolean> {
  try {
    await AsyncStorage.setItem(ACTIVE_SHARE_KEY, JSON.stringify(share));
    return true;
  } catch {
    return false;
  }
}
export async function clearActiveShare(): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(ACTIVE_SHARE_KEY);
    return true;
  } catch {
    return false;
  }
}
