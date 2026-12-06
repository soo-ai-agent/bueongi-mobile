import type { PrimaryGuardian } from "../../emergency/types/emergency";

export enum ArrivalLabel {
  CHECK_MARK = "✓",
  TITLE = "안전하게 도착했어요!",
  NO_GUARDIAN_SUBTITLE = "길 안내를 마쳤어요.\n오늘도 안전하게 도착했어요.",
  NOTIFY_GUARDIAN = "↗  보호자에게 도착 알리기",
  GO_HOME = "⌂ 홈으로 돌아가기",
}

export function arrivalSubtitleOf(primaryGuardian: PrimaryGuardian): string {
  if (primaryGuardian.isRegistered) {
    return `${primaryGuardian.guardian.name} 보호자에게\n도착을 알려 보세요.`;
  }
  return primaryGuardian.isLoading ? "" : ArrivalLabel.NO_GUARDIAN_SUBTITLE;
}
