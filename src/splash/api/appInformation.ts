import { api, NO_CONFIGURATION } from "../../common/api/httpClient";
import type { AppInformationResponseDto } from "../types/dto";

// TODO: api 객체 별도로 맞추고, 그 객체로 API 호출하는 함수를 만들어서 사용
export function loadAppInformation(): Promise<AppInformationResponseDto> {
  return api.get<AppInformationResponseDto>("/api/app-info", NO_CONFIGURATION);
}
