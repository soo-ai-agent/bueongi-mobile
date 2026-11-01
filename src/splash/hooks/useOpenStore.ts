import { Linking } from "react-native";
import { notify } from "../../common/lib/notify";
import { UpdateMessages } from "../enums/startup";
import { storeUrl } from "../lib/storeUrl";

export interface OpenStore {
  openStore: () => Promise<void>;
}

/** 스토어 상세 페이지 열기 하나만 책임진다 — 못 열면 검색 안내. */
export function useOpenStore(): OpenStore {
  const openStore = async (): Promise<void> => {
    try {
      await Linking.openURL(storeUrl());
    } catch {
      notify.info(UpdateMessages.STORE_OPEN_FAILED);
    }
  };

  return { openStore };
}
