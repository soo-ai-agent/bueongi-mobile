import { useQuery } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";
import { getShareWatching } from "../api/share";
import { ShareLinkStatus } from "../enums/share";
import type { ShareLinkState } from "../types/share";

const WATCHING_CHECK_INTERVAL_MS: number = 5000;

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
