import { useEffect, useRef, useState, type RefObject } from "react";
import { notify } from "../../common/lib/notify";
import { AppUpdateRequirement } from "../enums/appInfo";
import { UpdateMessages } from "../enums/startup";
import { openStore, requireUpdate } from "../services/openStore";

export function useUpdateNotice(updateRequirement: AppUpdateRequirement): boolean {
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const hasAsked: RefObject<boolean> = useRef<boolean>(false);

  useEffect(() => {
    if (updateRequirement === AppUpdateRequirement.NONE || hasAsked.current) {
      return;
    }
    hasAsked.current = true;
    if (updateRequirement === AppUpdateRequirement.FORCE) {
      void requireUpdate();
      return;
    }
    void notify.confirm({
      title: UpdateMessages.RECOMMEND_TITLE,
      body: UpdateMessages.RECOMMEND_BODY,
      confirmText: UpdateMessages.RECOMMEND_CONFIRM,
      cancelText: UpdateMessages.RECOMMEND_LATER,
      isDestructive: false,
    }).then((isConfirmed) => {
      if (isConfirmed) {
        void openStore();
      }
      setIsAnswered(true);
    });
  }, [updateRequirement]);

  return updateRequirement === AppUpdateRequirement.NONE || isAnswered;
}
