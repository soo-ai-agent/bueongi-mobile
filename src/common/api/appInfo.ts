import { httpClient } from "./httpClient";

export const APP_INFO_PATH = "/api/app-info";

export async function requestAppInfo(signal: AbortSignal): Promise<unknown> {
  const response = await httpClient.get<unknown>(APP_INFO_PATH, { signal });
  return response.data;
}
