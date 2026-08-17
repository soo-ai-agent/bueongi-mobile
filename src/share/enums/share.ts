export enum ShareExpiresHours {
  ONE = 1,
  TWO = 2,
  THREE = 3,
}

export enum ShareDisclosureMessages {
  TITLE = "백그라운드 위치 사용 안내",
  BODY = "부엉이는 안심귀가 위치 공유 중에 앱이 화면에 없거나 화면이 꺼져 있어도 보호자에게 위치를 계속 보내기 위해 위치 데이터를 수집해요. 공유가 끝나면 수집도 멈춰요.\n\n허용하지 않아도 화면이 켜져 있는 동안에는 위치가 공유돼요.",
  ACCEPT = "계속",
  DECLINE = "허용 안 함",
}

export enum ShareStatus {
  OK = "ok",
  DELAYED = "delayed",
  EXPIRED = "expired",
  FAILED = "failed",
}
