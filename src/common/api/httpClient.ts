import axios, { AxiosError, type AxiosInstance, type AxiosRequestConfig } from "axios";
import { API_BASE_URL } from "../lib/config";
import { loadClientId } from "../lib/clientId";
import { clientPlatform } from "../lib/clientPlatform";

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
      // AxiosError: response 없음 = 네트워크 끊김·타임아웃·취소 — 원본 오류를 그대로 둔다.
      return Promise.reject(error);
    },
  );
  return instance;
}

export const httpClient: AxiosInstance = createHttpClient();

export function isCanceledRequest(error: unknown): boolean {
  return axios.isCancel(error);
}
