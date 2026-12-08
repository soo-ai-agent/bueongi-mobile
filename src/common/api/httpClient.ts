import axios, { AxiosError } from "axios";
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "../lib/config";
import { loadClientId } from "./clientIdStorage";
import { getClientPlatform } from "../lib/clientPlatform";

const REQUEST_TIMEOUT_MS: number = 10_000;

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function addClientHeaders(requestConfig: InternalAxiosRequestConfig): Promise<InternalAxiosRequestConfig> {
  const clientId: string = await loadClientId();
  requestConfig.headers.set("X-Client-Id", clientId);

  const platform: string = getClientPlatform();
  requestConfig.headers.set("X-Client-Platform", platform);

  return requestConfig;
}

function keepResponse(response: AxiosResponse): AxiosResponse {
  return response;
}

function failWithApiError(error: AxiosError): Promise<never> {
  const serverResponse: AxiosResponse | undefined = error.response;
  if (serverResponse) {
    const url: string = error.config?.url ?? "";
    const status: number = serverResponse.status;
    const apiError: ApiError = new ApiError(status, `${url} (${status})`);
    return Promise.reject(apiError);
  }
  return Promise.reject(error);
}

export function makeHttpClient(config: AxiosRequestConfig): AxiosInstance {
  const instance: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: REQUEST_TIMEOUT_MS,
    headers: { Accept: "application/json" },
    ...config,
  });
  instance.interceptors.request.use(addClientHeaders);
  instance.interceptors.response.use(keepResponse, failWithApiError);
  return instance;
}

export const NO_CONFIG: AxiosRequestConfig = {};

export const httpClient: AxiosInstance = makeHttpClient(NO_CONFIG);

export interface Api {
  get<Response>(path: string, config: AxiosRequestConfig): Promise<Response>;
  post<Response>(path: string, body: object, config: AxiosRequestConfig): Promise<Response>;
  put<Response>(path: string, body: object, config: AxiosRequestConfig): Promise<Response>;
  delete<Response>(path: string, config: AxiosRequestConfig): Promise<Response>;
}

export const api: Api = {
  async get<Response>(path: string, config: AxiosRequestConfig): Promise<Response> {
    const response: AxiosResponse<Response> = await httpClient.get<Response>(path, config);
    return response.data;
  },
  async post<Response>(path: string, body: object, config: AxiosRequestConfig): Promise<Response> {
    const response: AxiosResponse<Response> = await httpClient.post<Response>(path, body, config);
    return response.data;
  },
  async put<Response>(path: string, body: object, config: AxiosRequestConfig): Promise<Response> {
    const response: AxiosResponse<Response> = await httpClient.put<Response>(path, body, config);
    return response.data;
  },
  async delete<Response>(path: string, config: AxiosRequestConfig): Promise<Response> {
    const response: AxiosResponse<Response> = await httpClient.delete<Response>(path, config);
    return response.data;
  },
};
