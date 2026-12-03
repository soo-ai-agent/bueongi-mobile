import type { AxiosResponse } from "axios";

import { httpClient } from "../../common/api/httpClient";
const APP_INFO_PATH: string = "/api/app-info";

export interface ServerInfo {
  serverVersion?: string;
  // 업데이트 정책을 아직 모르는 구버전 서버 호환 — 없거나 빈 값이면 판정을 건너뛴다.
  minSupportedAppVersion?: string;
  latestAppVersion?: string;
  // 서버가 접속 IP로 본 국가 코드(예: "KR"). 아직 내려주지 않는 서버도 있다.
  countryCode?: string;
}

// TODO: api 객체 별도로 맞추고, 그 객체로 API 호출하는 함수를 만들어서 사용
export async function requestAppInfo(): Promise<ServerInfo> {
  const response: AxiosResponse<ServerInfo> = await httpClient.get<ServerInfo>(APP_INFO_PATH);
  return response.data;
}
