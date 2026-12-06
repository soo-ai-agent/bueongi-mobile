import { useState } from "react";
import { setStringAsync } from "expo-clipboard";

export interface LinkCopy {
  isCopied: boolean;
  copy: () => Promise<void>;
}

// https://docs.expo.dev/versions/v54.0.0/sdk/clipboard/
export function useLinkCopy(link: string): LinkCopy {
  const [copiedLink, setCopiedLink] = useState<string>("");

  const copy = async (): Promise<void> => {
    if (link === "") {
      return;
    }
    try {
      await setStringAsync(link);
      setCopiedLink(link);
    } catch {
      return;
    }
  };

  return { isCopied: link !== "" && copiedLink === link, copy };
}
