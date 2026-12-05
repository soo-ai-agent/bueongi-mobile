import { Linking } from "react-native";
import { notify } from "../../common/lib/notify";
import { UpdateMessages } from "../enums/startup";
import { storeUrl } from "../lib/storeUrl";

export async function requireUpdate(): Promise<void> {
  await notify.require(UpdateMessages.FORCE_TITLE, UpdateMessages.FORCE_BODY, UpdateMessages.GO_TO_STORE);
  await openStore();
  void requireUpdate();
}

export async function openStore(): Promise<void> {
  try {
    await Linking.openURL(storeUrl());
  } catch {
    notify.info(UpdateMessages.STORE_OPEN_FAILED);
  }
}
