import { api } from "../../common/api/httpClient";

export interface ServerInfo {
  serverVersion?: string;
  minVersion?: string;
  latestVersion?: string;
  ipCountryCode?: string;
}

// TODO: api 객체 별도로 맞추고, 그 객체로 API 호출하는 함수를 만들어서 사용
export function requestAppInfo(): Promise<ServerInfo> {
  return api.get<ServerInfo>("/api/app-info");
}
