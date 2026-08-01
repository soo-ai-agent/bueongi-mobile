/**
 * 네이티브 스택 라우트 타입 — App.tsx의 네비게이터와 각 화면이 공유한다.
 * (App이 화면을 import하고 화면이 라우트 타입을 참조하는 순환을 피하려 타입만 여기 둔다.)
 *
 * 부엉이 사용자 앱은 전 화면을 네이티브로 이관 완료했다(MIGRATION.md) — 100% 네이티브. 전체 웹앱을 담던
 * WebView(WebApp) 래퍼는 제거됐고, 지도(KakaoMapView)만 작은 WebView를 쓴다.
 * 공용 데이터 타입(NativeDestination 등)은 최하위 leaf인 [types.ts]에 두고 여기서 참조·재노출한다.
 */

import type { LatLng, NativeDestination, RouteOption, SavedPlaceKey } from './types';

/** 기존 화면들이 이 경로에서 NativeDestination을 import하므로 재노출을 유지한다. */
export type { NativeDestination } from './types';

export type RootStackParamList = {
  /** 첫 실행 온보딩(네이티브 entry). 완료 후 네이티브 Home으로 진입한다. */
  Onboarding: undefined;
  /** 앱 진입 화면(네이티브). 검색 트리거·자주 가는 장소·최근 목적지·긴급 연락처 진입점. */
  Home: undefined;
  /**
   * 길안내(네이티브, 지도). RouteDetail '안심귀가 시작'에서 선택 경로·출발지·목적지를 넘겨받아
   * 실시간 추적·위치 공유·경로 이탈 재탐색·도착 감지를 수행한다.
   */
  Navigation: { route: RouteOption; origin: LatLng; destination: NativeDestination };
  /** 긴급 연락처 관리(네이티브). */
  EmergencyContacts: undefined;
  /** 귀가 완료(네이티브). destinationName은 도착 안내 문구·공유 메시지에 쓰인다. */
  Arrived: { destinationName?: string } | undefined;
  /** 목적지 확인(네이티브, 지도). destination이 없으면 검색으로 되돌리는 안내를 띄운다. */
  ConfirmLocation: { destination?: NativeDestination } | undefined;
  /**
   * 장소검색(네이티브). saveAs면 선택 결과를 자주 가는 장소로 저장, asOrigin이면 출발지 직접 지정으로 복귀,
   * 둘 다 없으면 목적지 선택 → RouteComparison.
   */
  PlaceSearch: { saveAs?: SavedPlaceKey; asOrigin?: boolean } | undefined;
  /**
   * 경로 비교(네이티브, 지도). destination은 선택 목적지(없으면 appData.selectedDestination에서 복원),
   * manualOrigin은 '출발지 직접 선택'으로 되돌아올 때의 출발 좌표.
   */
  RouteComparison: { destination?: NativeDestination; manualOrigin?: LatLng } | undefined;
  /** 경로 상세(네이티브, 지도). 선택한 경로·출발지·목적지를 넘겨받아 안전점수·시설을 표시한다. */
  RouteDetail: { route: RouteOption; origin: LatLng; destination: NativeDestination };
};
