import axios, { AxiosError } from "axios";
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "../lib/configuration";
import { loadClientId } from "./clientIdStorage";
import { getClientPlatform } from "../lib/clientPlatform";

const REQUEST_TIMEOUT_MILLISECONDS: number = 10_000;

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function addClientHeaders(requestConfiguration: InternalAxiosRequestConfig): Promise<InternalAxiosRequestConfig> {
  const clientId: string = await loadClientId();
  requestConfiguration.headers.set("X-Client-Id", clientId);

  const platform: string = getClientPlatform();
  requestConfiguration.headers.set("X-Client-Platform", platform);

  return requestConfiguration;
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

export const NO_CONFIGURATION: AxiosRequestConfig = {};

export const httpClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MILLISECONDS,
  headers: { Accept: "application/json" },
});

httpClient.interceptors.request.use(addClientHeaders);
httpClient.interceptors.response.use(keepResponse, failWithApiError);

interface Api {
  get<Response>(path: string, configuration: AxiosRequestConfig): Promise<Response>;
  post<Response>(path: string, body: object, configuration: AxiosRequestConfig): Promise<Response>;
}

export const api: Api = {
  async get<Response>(path: string, configuration: AxiosRequestConfig): Promise<Response> {
    const response: AxiosResponse<Response> = await httpClient.get<Response>(path, configuration);
    return response.data;
  },
  async post<Response>(path: string, body: object, configuration: AxiosRequestConfig): Promise<Response> {
    const response: AxiosResponse<Response> = await httpClient.post<Response>(path, body, configuration);
    return response.data;
  },
};
