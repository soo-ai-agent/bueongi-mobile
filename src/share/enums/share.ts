export enum ShareDisclosureMessages {
  TITLE = "화면이 꺼져도 위치를 보낼까요?",
  BODY = "부엉이는 안심귀가 공유 중에 앱이 화면에 없거나 화면이 꺼져 있어도 보호자에게 위치를 보내기 위해 위치 데이터를 수집해요.\n\n" +
    "• 공유 중에만 수집하고, 공유가 끝나면 멈춰요\n" +
    "• '화면 켜졌을 때만'을 고르면 화면이 꺼지는 순간 보호자에게 위치가 끊겨요",
  ACCEPT = "계속 보내기",
  DECLINE = "화면 켜졌을 때만",
}

export enum ShareDisclosureResultMessages {
  FOREGROUND_ONLY = "화면이 켜져 있는 동안만 위치가 공유돼요. 화면을 끄면 보호자에게 위치가 끊겨요.",
}

export enum ShareStatus {
  PREPARING = "preparing",
  OK = "ok",
  DELAYED = "delayed",
  EXPIRED = "expired",
  FAILED = "failed",
}

export enum ShareLinkStatus {
  PREPARING = "PREPARING",
  ACTIVE = "ACTIVE",
  EXPIRED = "EXPIRED",
  FAILED = "FAILED",
}

export enum ActiveShareStatus {
  NONE = "NONE",
  ACTIVE = "ACTIVE",
  EXPIRED = "EXPIRED",
  UNREADABLE = "UNREADABLE",
}

export enum ShareIssueStatus {
  READY = "READY",
  EXPIRED = "EXPIRED",
  FAILED = "FAILED",
  CANCELLED = "CANCELLED",
}

export enum ShareBannerMessages {
  EXPIRED = "위치 공유가 만료됐어요 · 안내를 끝내고 다시 시작해 주세요",
  FAILED = "공유 링크를 만들지 못했어요 · 보호자에게 위치가 공유되지 않아요",
  DELAYED = "위치 전송이 지연되고 있어요 · 재연결 중…",
}

export enum ShareResultMessages {
  LINK_PREPARING = "공유 링크를 준비하고 있어요. 잠시 후 다시 눌러 주세요.",
  SHEET_FAILED = "공유 화면을 열지 못했어요. 다시 시도해 주세요.",
  NOTIFY_FAILED = "알림 전송에 실패했어요. 다시 시도해 주세요.",
}
