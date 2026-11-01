import { useEffect } from "react";
import { notify } from "../../common/lib/notify";
import { AppInfoStatus, AppUpdateRequirement } from "../enums/appInfo";
import { UpdateMessages } from "../enums/startup";
import type { AppInfoResult } from "../types/appInfo";

// 화면을 오가며 다시 렌더돼도 앱 실행당 한 번만 묻는다.
let hasAskedUpdate: boolean = false;

/** 권장 업데이트면 스토어로 갈지 1회 묻는다. */
export function useUpdateNotice(appInfo: AppInfoResult, openStore: () => Promise<void>): void {
  const isRecommended: boolean =
    appInfo.status === AppInfoStatus.SUCCESS &&
    appInfo.updateRequirement === AppUpdateRequirement.RECOMMEND;

  useEffect(() => {
    if (!isRecommended || hasAskedUpdate) {
      return;
    }
    hasAskedUpdate = true;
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
