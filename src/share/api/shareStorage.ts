import { NOT_STORED, readStored, removeStored, writeStored } from "../../common/api/deviceStorage";
import { ActiveShareStatus } from "../enums/share";
import type { ActiveShareLoad, CreateShareResponse } from "../types/share";
import { isShareTimeOver } from "../lib/shareTimeOver";

const ACTIVE_SHARE_KEY: string = "bueongi-active-share-v1";
const NEVER_ENDS: string = "";

type ShareStoredBeforeEndsAt = Omit<CreateShareResponse, "endsAt">;

function isOldShare(value: unknown): value is ShareStoredBeforeEndsAt {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const hasToken: boolean = "token" in value && typeof value.token === "string";
  const hasOwnerSecret: boolean = "ownerSecret" in value && typeof value.ownerSecret === "string";
  const hasShareUrl: boolean = "shareUrl" in value && typeof value.shareUrl === "string";
  return hasToken && hasOwnerSecret && hasShareUrl;
}

function getStoredEndsAt(stored: ShareStoredBeforeEndsAt): string {
  if ("endsAt" in stored && typeof stored.endsAt === "string") {
    return stored.endsAt;
  }
  if ("expiresAt" in stored && typeof stored.expiresAt === "string") {
    return stored.expiresAt;
  }
  return NEVER_ENDS;
}

function readStoredShare(raw: string): ActiveShareLoad {
  let stored: unknown;
  try {
    stored = JSON.parse(raw);
  } catch {
    return { status: ActiveShareStatus.BROKEN };
  }
  if (!isOldShare(stored)) {
    return { status: ActiveShareStatus.BROKEN };
  }

  const share: CreateShareResponse = {
    token: stored.token,
    ownerSecret: stored.ownerSecret,
    shareUrl: stored.shareUrl,
    endsAt: getStoredEndsAt(stored),
  };
  if (isShareTimeOver(share)) {
    return { status: ActiveShareStatus.TIME_OVER };
  }
  return { status: ActiveShareStatus.ACTIVE, share };
}

export async function loadActiveShare(): Promise<ActiveShareLoad> {
  let raw: string;
  try {
    raw = await readStored(ACTIVE_SHARE_KEY);
  } catch {
    return { status: ActiveShareStatus.BROKEN };
  }

  if (raw === NOT_STORED) {
    return { status: ActiveShareStatus.NONE };
  }
  return readStoredShare(raw);
}

export async function saveActiveShare(share: CreateShareResponse): Promise<boolean> {
  try {
    const json: string = JSON.stringify(share);
    await writeStored(ACTIVE_SHARE_KEY, json);
    return true;
  } catch {
    return false;
  }
}

export async function clearActiveShare(): Promise<boolean> {
  try {
    await removeStored(ACTIVE_SHARE_KEY);
    return true;
  } catch {
    return false;
  }
}
