import { notify } from "../../common/lib/notify";
import { GuardianResultMessages } from "../enums/emergency";

let hasNotifiedUnreadable: boolean = false;

export function notifyGuardianListUnreadable(): void {
  notify.info(GuardianResultMessages.LIST_UNREADABLE);
}

export function notifyGuardianListUnreadableOnce(): void {
  if (hasNotifiedUnreadable) {
    return;
  }
  hasNotifiedUnreadable = true;
  notifyGuardianListUnreadable();
}
