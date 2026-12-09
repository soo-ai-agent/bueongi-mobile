import { BackHandler, Linking } from "react-native";
import { notify } from "../../common/lib/notify";
import { UpdateMessages } from "../enums/startup";
import { getStoreUrl } from "../lib/storeUrl";

export async function askUpdate(): Promise<void> {
  if (getStoreUrl() === "") {
    await notify.require(UpdateMessages.FORCE_TITLE, UpdateMessages.FORCE_BODY_WITHOUT_STORE, UpdateMessages.CONFIRM);
  } else {
    await notify.require(UpdateMessages.FORCE_TITLE, UpdateMessages.FORCE_BODY, UpdateMessages.GO_TO_STORE);
    await openStore();
  }

  /**
   * 공식문서: exitApp 은 Android 에서만 앱을 끈다
   * https://reactnative.dev/docs/backhandler
   */
  BackHandler.exitApp();

  // TODO: iOS 는 앱을 끌 수 없어 알림을 다시 띄운다
  void askUpdate();
}

export async function openStore(): Promise<void> {
  const url: string = getStoreUrl();
  if (url === "") {
    notify.information(UpdateMessages.STORE_OPEN_FAILED);
    return;
  }

  try {
    await Linking.openURL(url);
  } catch {
    notify.information(UpdateMessages.STORE_OPEN_FAILED);
  }
}
