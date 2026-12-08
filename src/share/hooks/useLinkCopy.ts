import { useState } from "react";
import { setStringAsync } from "expo-clipboard";

export interface LinkCopy {
  isCopied: boolean;
  copy: () => Promise<void>;
}

/**
 * 공유 링크를 클립보드에 복사합니다.
 * https://docs.expo.dev/versions/v54.0.0/sdk/clipboard/
 *
 * @param link 복사할 링크
 * @returns 지금 링크를 복사했는지와 복사 함수
 */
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

  const hasLink: boolean = link !== "";
  const isCopied: boolean = hasLink && copiedLink === link;

  return { isCopied, copy };
}
