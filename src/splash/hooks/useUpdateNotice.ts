import { useEffect, useRef, useState, type RefObject } from "react";
import { notify } from "../../common/lib/notify";
import { AppUpdateRequirement } from "../enums/appInfo";
import { UpdateMessages } from "../enums/startup";
import { openStore, requireUpdate } from "../services/openStore";

function askRecommendedUpdate(): Promise<boolean> {
  return notify.confirm({
    title: UpdateMessages.RECOMMEND_TITLE,
    body: UpdateMessages.RECOMMEND_BODY,
    confirmText: UpdateMessages.RECOMMEND_CONFIRM,
    cancelText: UpdateMessages.RECOMMEND_LATER,
    isDestructive: false,
  });
}

/**
 * 업데이트가 필요하면 한 번 알립니다.
 *
 * @param updateRequirement 업데이트 필요 정도
 * @returns 업데이트가 필요 없거나 알림에 답했으면 true
 */
export function useUpdateNotice(updateRequirement: AppUpdateRequirement): boolean {
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const hasAsked: RefObject<boolean> = useRef<boolean>(false);

  useEffect(() => {
    if (hasAsked.current) {
      return;
    }
    switch (updateRequirement) {
      case AppUpdateRequirement.NONE:
        return;
      case AppUpdateRequirement.FORCE:
        hasAsked.current = true;
        void requireUpdate();
        return;
      case AppUpdateRequirement.RECOMMEND:
        hasAsked.current = true;
        void askRecommendedUpdate().then((isConfirmed: boolean) => {
          if (isConfirmed) {
            void openStore();
          }
          setIsAnswered(true);
        });
        return;
      default: {
        const unhandled: never = updateRequirement;
        return unhandled;
      }
    }
  }, [updateRequirement]);

  return updateRequirement === AppUpdateRequirement.NONE || isAnswered;
}
