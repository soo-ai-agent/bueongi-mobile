import { useEffect } from "react";
import { notify } from "../../common/lib/notify";
import { AppUpdateRequirement } from "../enums/appInfo";
import { UpdateMessages } from "../enums/startup";

let hasAskedUpdateThisLaunch: boolean = false;

export function useUpdateNotice(
  updateRequirement: AppUpdateRequirement | undefined,
  openStore: () => Promise<void>,
): void {
  const isRecommended: boolean = updateRequirement === AppUpdateRequirement.RECOMMEND;

  useEffect(() => {
    if (!isRecommended || hasAskedUpdateThisLaunch) {
      return;
    }
    hasAskedUpdateThisLaunch = true;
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
    });
  }, [isRecommended, openStore]);
}
