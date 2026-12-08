import { api, NO_CONFIG } from "../../common/api/httpClient";
import type { AppInfoResponseDto } from "../types/dto";

// TODO: api 객체 별도로 맞추고, 그 객체로 API 호출하는 함수를 만들어서 사용
export function requestAppInfo(): Promise<AppInfoResponseDto> {
  return api.get<AppInfoResponseDto>("/api/app-info", NO_CONFIG);
}
