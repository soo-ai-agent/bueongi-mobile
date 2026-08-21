import axios, { AxiosError, type AxiosInstance, type AxiosRequestConfig } from "axios";
import { API_BASE_URL } from "../lib/config";
import { loadClientId } from "../lib/clientId";
import { clientPlatform } from "../lib/clientPlatform";

/**
 * 중앙 axios 클라이언트 — 앱의 모든 백엔드 호출이 여기를 지난다(웹 프론트와 같은 규약).
 *
 * - 주소·타임아웃 한 곳: baseURL 과 요청 제한 시간을 여기서만 정한다.
 * - 에러 일원화: 서버가 응답을 준 비2xx 는 인터셉터가 ApiError(status 포함)로 바꾼다.
 *   네트워크 끊김·타임아웃·취소는 원본 오류를 그대로 둔다(호출부가 구분해야 한다).
 * - 상태를 직접 봐야 하는 호출(공유 API 의 404 = 만료)은 `validateStatus: () => true` 로
 *   인터셉터 매핑을 건너뛰고 상태 코드를 직접 분기한다.
 * - 익명 `X-Client-Id` 를 붙인다(웹과 같은 규약) — 서버가 고유 사용자 수를 세는 비PII 값이다.
 *   id 적재를 기다렸다 붙인다 — 앱이 뜨자마자 나가는 첫 호출(스플래시의 app-info)이 빠지면
 *   그 사용자가 서버에서 unknown 으로 보인다.
 */

/** 요청 제한 시간 — 걷는 중에 무한정 매달리지 않게 짧게 둔다(경로·장소 조회 모두 이 안에서 끝난다). */
const REQUEST_TIMEOUT_MS: number = 10_000;

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function createHttpClient(config: AxiosRequestConfig = {}): AxiosInstance {
  const instance: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: REQUEST_TIMEOUT_MS,
    headers: { Accept: "application/json" },
    ...config,
  });
  instance.interceptors.request.use(async (requestConfig) => {
    requestConfig.headers.set("X-Client-Id", await loadClientId());
    requestConfig.headers.set("X-Client-Platform", clientPlatform());
    return requestConfig;
  });
  instance.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      if (error.response) {
        const url: string = error.config?.url ?? "";
        return Promise.reject(new ApiError(error.response.status, `${url} (${error.response.status})`));
      }
      return Promise.reject(error);
    },
  );
  return instance;
}

export const httpClient: AxiosInstance = createHttpClient();

/** 화면 이동·언마운트로 취소된 요청인지 — 취소는 실패가 아니라 정상 흐름이라 조용히 넘긴다. */
export function isCanceledRequest(error: unknown): boolean {
  return axios.isCancel(error);
}
