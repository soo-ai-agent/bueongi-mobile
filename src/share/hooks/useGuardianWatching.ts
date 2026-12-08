import { useQuery } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";
import { getShareWatching } from "../api/share";
import { ShareLinkStatus } from "../enums/share";
import type { ShareLinkState } from "../types/share";

const WATCHING_CHECK_INTERVAL_MS: number = 5000;

/**
 * 공유가 활성인 동안 보호자가 보고 있는지 5초마다 확인합니다.
 *
 * @param link 공유 링크 상태
 * @returns 보호자가 보고 있으면 true. 확인에 실패하면 false
 */
export function useGuardianWatching(link: ShareLinkState): boolean {
  const isActive: boolean = link.status === ShareLinkStatus.ACTIVE;
  const token: string = link.status === ShareLinkStatus.ACTIVE ? link.share.token : "";
  const ownerSecret: string = link.status === ShareLinkStatus.ACTIVE ? link.share.ownerSecret : "";

  const { data, isError }: UseQueryResult<boolean, Error> = useQuery({
    queryKey: ["share-watching", token],
    queryFn: () => getShareWatching(token, ownerSecret),
    enabled: isActive,
    refetchInterval: WATCHING_CHECK_INTERVAL_MS,
  });

  return isActive && !isError && data === true;
}
