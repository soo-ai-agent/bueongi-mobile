import { useQuery } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";
import { getShareWatching } from "../api/share";
import { ShareLinkStatus } from "../enums/share";
import type { ShareLinkState } from "../types/share";

const WATCHING_CHECK_INTERVAL_MILLISECONDS: number = 5000;

function getToken(link: ShareLinkState): string {
  if (link.status === ShareLinkStatus.ACTIVE) {
    return link.share.token;
  }
  return "";
}

function getOwnerSecret(link: ShareLinkState): string {
  if (link.status === ShareLinkStatus.ACTIVE) {
    return link.share.ownerSecret;
  }
  return "";
}

/**
 * 공유가 활성인 동안 보호자가 보고 있는지 5초마다 확인합니다.
 *
 * @param link 공유 링크 상태
 * @returns 보호자가 보고 있으면 true. 확인에 실패하면 false
 */
export function useGuardianWatching(link: ShareLinkState): boolean {
  const isActive: boolean = link.status === ShareLinkStatus.ACTIVE;
  const token: string = getToken(link);
  const ownerSecret: string = getOwnerSecret(link);

  const { data, isError }: UseQueryResult<boolean, Error> = useQuery({
    queryKey: ["share-watching", token],
    queryFn: () => getShareWatching(token, ownerSecret),
    enabled: isActive,
    refetchInterval: WATCHING_CHECK_INTERVAL_MILLISECONDS,
  });

  return isActive && !isError && data === true;
}
