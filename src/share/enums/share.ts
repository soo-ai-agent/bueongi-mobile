export enum ShareExpiresHours {
  ONE = 1,
  TWO = 2,
  THREE = 3,
}

export enum ShareDisclosureMessages {
  TITLE = "백그라운드 위치 안내",
  BODY = "화면이 꺼져도 보호자에게 내 위치를 계속 보내려면 백그라운드 위치 권한이 필요해요.\n\n• 위치 공유 중에만 써요\n• 공유가 끝나면 바로 멈춰요\n• 허용하지 않아도 화면이 켜진 동안은 공유돼요",
  ACCEPT = "계속",
  DECLINE = "허용 안 함",
}

export enum ShareStatus {
  OK = "ok",
  DELAYED = "delayed",
  EXPIRED = "expired",
  FAILED = "failed",
}
