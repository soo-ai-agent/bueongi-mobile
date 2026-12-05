import axios, { AxiosError, type AxiosInstance, type AxiosRequestConfig } from "axios";
import { API_BASE_URL } from "../lib/config";
import { loadClientId } from "../lib/clientId";
import { clientPlatform } from "../lib/clientPlatform";

const REQUEST_TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function createHttpClient(config: AxiosRequestConfig = {}): AxiosInstance {
  const instance = axios.create({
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
      const serverResponse = error.response;
      if (serverResponse) {
        const url = error.config?.url ?? "";
        const status = serverResponse.status;
        return Promise.reject(new ApiError(status, `${url} (${status})`));
      }
      return Promise.reject(error);
    },
  );
  return instance;
}

export const httpClient = createHttpClient();
