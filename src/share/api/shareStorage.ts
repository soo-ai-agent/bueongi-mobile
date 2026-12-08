import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActiveShareStatus } from "../enums/share";
import type { ActiveShareLoad, CreateShareResponse } from "../types/share";
import { isShareExpired } from "../lib/shareExpiry";

const ACTIVE_SHARE_KEY: string = "bueongi-active-share-v1";
const NEVER_EXPIRES: string = "";

type ShareStoredBeforeExpiresAt = Omit<CreateShareResponse, "expiresAt">;

function isOldShare(value: unknown): value is ShareStoredBeforeExpiresAt {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const hasToken: boolean = "token" in value && typeof value.token === "string";
  const hasOwnerSecret: boolean = "ownerSecret" in value && typeof value.ownerSecret === "string";
  const hasShareUrl: boolean = "shareUrl" in value && typeof value.shareUrl === "string";
  return hasToken && hasOwnerSecret && hasShareUrl;
}

function getStoredExpiresAt(stored: ShareStoredBeforeExpiresAt): string {
  if ("expiresAt" in stored && typeof stored.expiresAt === "string") {
    return stored.expiresAt;
  }
  return NEVER_EXPIRES;
}

function readStoredShare(raw: string): ActiveShareLoad {
  let stored: unknown;
  try {
    stored = JSON.parse(raw);
  } catch {
    return { status: ActiveShareStatus.UNREADABLE };
  }
  if (!isOldShare(stored)) {
    return { status: ActiveShareStatus.UNREADABLE };
  }

  const share: CreateShareResponse = {
    token: stored.token,
    ownerSecret: stored.ownerSecret,
    shareUrl: stored.shareUrl,
    expiresAt: getStoredExpiresAt(stored),
  };
  if (isShareExpired(share)) {
    return { status: ActiveShareStatus.EXPIRED };
  }
  return { status: ActiveShareStatus.ACTIVE, share };
}

export async function loadActiveShare(): Promise<ActiveShareLoad> {
  let raw: string | null;
  try {
    raw = await AsyncStorage.getItem(ACTIVE_SHARE_KEY);
  } catch {
    return { status: ActiveShareStatus.UNREADABLE };
  }

  if (!raw) {
    return { status: ActiveShareStatus.NONE };
  }
  return readStoredShare(raw);
}

export async function saveActiveShare(share: CreateShareResponse): Promise<boolean> {
  try {
    const json: string = JSON.stringify(share);
    await AsyncStorage.setItem(ACTIVE_SHARE_KEY, json);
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
