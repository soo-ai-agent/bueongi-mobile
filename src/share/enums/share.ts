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

export enum ShareSheetLabel {
  TITLE = "보호자에게 내 위치를 보여 줄까요?",
  DESCRIPTION = "링크를 받은 사람은 앱을 깔거나 로그인하지 않아도 내 위치, 목적지, 남은 시간을 볼 수 있어요.",
  POINT_INTERVAL = "위치는 5초마다 새로 보내요.",
  POINT_END = "귀가 완료를 누르면 공유가 바로 끝나요.",
  POINT_TRUST = "링크가 있으면 누구나 볼 수 있으니 믿는 사람에게만 보내 주세요.",
  LINK = "공유 링크",
  LINK_PREPARING = "링크를 만들고 있어요",
  COPY = "복사",
  COPIED = "복사했어요",
  SEND = "링크 보내기",
  LATER = "나중에 할게요",
}

export enum ShareNotificationLabel {
  TITLE = "부엉이 동행 중",
  BODY = "보호자에게 위치를 공유하고 있어요",
}
