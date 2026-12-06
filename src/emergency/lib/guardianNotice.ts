import { notify } from "../../common/lib/notify";
import { GuardianResultMessages } from "../enums/emergency";

export function notifyGuardianListUnreadable(): void {
  notify.info(GuardianResultMessages.LIST_UNREADABLE);
}
