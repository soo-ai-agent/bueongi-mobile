import { Linking } from "react-native";
import { notify } from "../../common/lib/notify";
import { UpdateMessages } from "../enums/startup";
import { storeUrl } from "../lib/storeUrl";

export async function openStore(): Promise<void> {
  try {
    await Linking.openURL(storeUrl());
  } catch {
    notify.info(UpdateMessages.STORE_OPEN_FAILED);
  }
}
