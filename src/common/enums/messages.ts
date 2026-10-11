export enum LocationResultMessages {
  PERMISSION_CHECK_FAILED = "위치 권한을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.",
  PERMISSION_DENIED = "위치 권한이 거부되었어요. 설정에서 위치 권한을 허용하거나, 출발지를 직접 선택해 주세요.",
  PERMISSION_REQUIRED = "길안내 중 실시간 위치가 필요해요. 설정에서 위치 권한을 허용해 주세요.",
  TRACKING_FAILED = "현재 위치를 추적하지 못했어요. 실내·지하는 신호가 약할 수 있어요.",
}

export enum MapResultMessages {
  LOAD_FAILED = "지도를 불러오지 못했어요. 네트워크 연결을 확인해 주세요. 안심 시설과 경로가 지도에 보이지 않을 수 있어요.",
  LINK_FAILED = "연결할 앱을 찾지 못했어요.",
}
