import type { AxiosResponse } from "axios";

import { httpClient } from "../../common/api/httpClient";
const APP_INFO_PATH: string = "/api/app-info";

export interface ServerInfo {
  serverVersion?: string;
  minSupportedAppVersion?: string;
  latestAppVersion?: string;
  ipCountryCode?: string;
}

// TODO: api 객체 별도로 맞추고, 그 객체로 API 호출하는 함수를 만들어서 사용
export async function requestAppInfo(): Promise<ServerInfo> {
  const response: AxiosResponse<ServerInfo> = await httpClient.get<ServerInfo>(APP_INFO_PATH);
  return response.data;
}
