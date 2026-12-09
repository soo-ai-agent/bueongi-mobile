import { useEffect, useRef, useState, type RefObject } from "react";
import { notify } from "../../common/lib/notify";
import { AppUpdateNeed } from "../enums/appInformation";
import { UpdateMessages } from "../enums/startup";
import { openStore, askUpdate } from "../services/openStore";

function askRecommendedUpdate(): Promise<boolean> {
  return notify.confirm({
    title: UpdateMessages.RECOMMEND_TITLE,
    body: UpdateMessages.RECOMMEND_BODY,
    confirmText: UpdateMessages.RECOMMEND_CONFIRM,
    cancelText: UpdateMessages.RECOMMEND_LATER,
    isDanger: false,
  });
}

/**
 * 업데이트가 필요하면 한 번 알립니다.
 *
 * @param updateNeed 업데이트 필요 정도
 * @returns 업데이트가 필요 없거나 알림에 답했으면 true
 */
export function useUpdateNotice(updateNeed: AppUpdateNeed): boolean {
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const hasAsked: RefObject<boolean> = useRef<boolean>(false);

  useEffect(() => {
    if (hasAsked.current) {
      return;
    }
    switch (updateNeed) {
      case AppUpdateNeed.NONE:
        return;
      case AppUpdateNeed.FORCE:
        hasAsked.current = true;
        void askUpdate();
        return;
      case AppUpdateNeed.RECOMMEND:
        hasAsked.current = true;
        void askRecommendedUpdate().then((isConfirmed: boolean) => {
          if (isConfirmed) {
            void openStore();
          }
          setIsAnswered(true);
        });
        return;
      default: {
        const missed: never = updateNeed;
        return missed;
      }
    }
  }, [updateNeed]);

  return updateNeed === AppUpdateNeed.NONE || isAnswered;
}
