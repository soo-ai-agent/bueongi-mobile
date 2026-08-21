export enum ShareExpiresHours {
  ONE = 1,
  TWO = 2,
  THREE = 3,
}

/**
 * 백그라운드 위치 사전 고지(Play 정책) — 두 선택지가 실제로 다른 결과를 낳는다는 것이 문구에 드러나야 한다.
 * 거절하면 백그라운드 권한을 요청하지 않으므로, 화면이 꺼지는 순간 보호자에게 위치가 끊긴다.
 */
export enum ShareDisclosureMessages {
  TITLE = "화면이 꺼져도 위치를 보낼까요?",
  BODY = "부엉이는 안심귀가 공유 중에 앱이 화면에 없거나 화면이 꺼져 있어도 보호자에게 위치를 보내기 위해 위치 데이터를 수집해요.\n\n• 공유 중에만 수집하고, 공유가 끝나면 멈춰요\n• '화면 켜졌을 때만'을 고르면 화면이 꺼지는 순간 보호자에게 위치가 끊겨요",
  ACCEPT = "계속 보내기",
  DECLINE = "화면 켜졌을 때만",
}

export enum ShareDisclosureResultMessages {
  FOREGROUND_ONLY = "화면이 켜져 있는 동안만 위치가 공유돼요. 화면을 끄면 보호자에게 위치가 끊겨요.",
}

export enum ShareStatus {
  OK = "ok",
  DELAYED = "delayed",
  EXPIRED = "expired",
  FAILED = "failed",
  /** 서버가 세션을 잊어 새 링크로 이어 가는 중 — 예전 링크는 죽었으니 다시 보내야 한다. */
  RENEWED = "renewed",
}

export enum ShareBannerMessages {
  EXPIRED = "위치 공유가 만료됐어요 · 안내를 끝내고 다시 시작해 주세요",
  FAILED = "공유 링크를 만들지 못했어요 · 보호자에게 위치가 공유되지 않아요",
  DELAYED = "위치 전송이 지연되고 있어요 · 재연결 중…",
  RENEWED = "공유 링크가 새로 만들어졌어요 · 보호자에게 다시 보내주세요",
}
