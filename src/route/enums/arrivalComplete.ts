import { PrimaryGuardianStatus } from "../../emergency/enums/emergency";
import type { PrimaryGuardian } from "../../emergency/types/emergency";

export enum ArrivalLabel {
  TITLE = "무사히 도착했어요",
  NO_GUARDIAN_SUBTITLE = "보호자와의 위치 공유도 함께 끝냈어요.",
  NOTIFY_GUARDIAN = "보호자에게 도착 알리기",
  GO_HOME = "확인",
}

export function arrivalSubtitleOf(primaryGuardian: PrimaryGuardian): string {
  switch (primaryGuardian.status) {
    case PrimaryGuardianStatus.LOADING:
      return "";
    case PrimaryGuardianStatus.NONE:
      return ArrivalLabel.NO_GUARDIAN_SUBTITLE;
    case PrimaryGuardianStatus.REGISTERED:
      return `위치 공유도 함께 끝냈어요.\n${primaryGuardian.guardian.name} 보호자에게 도착을 알려 보세요.`;
    default: {
      const unhandled: never = primaryGuardian;
      return unhandled;
    }
  }
}
