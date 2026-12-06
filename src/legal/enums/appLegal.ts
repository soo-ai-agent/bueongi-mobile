export enum AppLegalLabel {
  TITLE = "권한·라이선스 안내",
  PERMISSIONS_TITLE = "앱이 사용하는 권한",
  SOURCES_TITLE = "외부 서비스·데이터 출처",
  LICENSES_TITLE = "오픈소스 라이선스",
  LICENSES_BODY = "이 앱은 아래 오픈소스 소프트웨어를 사용하며, 각 라이선스 조건을 따릅니다.",
}

const PERMISSION_NOTICES: readonly string[] = [
  "• 위치(사용 중): 현재 위치 기반 안심 경로 안내와 지도 표시에 사용해요.",
  "• 위치(백그라운드): 안심귀가 위치 공유 중에만, 화면이 꺼져도 보호자에게 위치를 계속 보내기 위해 사용해요."
    + " 공유를 시작할 때 별도로 동의를 받고, 공유가 끝나면 멈춰요.",
  "• 알림(포그라운드 서비스): 위치 공유가 진행 중임을 상단 알림으로 표시해요.",
];

const SOURCE_NOTICES: readonly string[] = [
  "• 지도: Kakao Maps (카카오)",
  "• 보행 경로 탐색: Tmap (SK open API)",
  "• 안심 시설 데이터: 공공데이터포털·서울 열린데이터광장·경찰청 생활안전지도 (공공누리 출처표시)",
  "• 아동안전지킴이집: 안전Dream 안전지도 [자료 출처: 경찰청]",
  "• 광고: Google AdMob — 광고 식별자가 광고 제공에 사용될 수 있어요.",
  "• 부엉이 그림: Google Noto Animated Emoji (CC BY 4.0)",
  "• 글꼴: Pretendard 1.3.9 (SIL Open Font License 1.1)",
  "• 위치 공유 시 현재 위치가 부엉이 서버로 전송되며, 공유 만료 후 조회할 수 없어요.",
];

export const PERMISSION_NOTICE_TEXT: string = PERMISSION_NOTICES.join("\n");
export const SOURCE_NOTICE_TEXT: string = SOURCE_NOTICES.join("\n");
