import { API_BASE_URL } from "../lib/config";

export const APP_INFO_PATH = "/api/app-info";

export async function requestAppInfo(signal: AbortSignal): Promise<unknown> {
  const response = await fetch(`${API_BASE_URL}${APP_INFO_PATH}`, {
    method: "GET", headers: { Accept: "application/json" }, signal
  });
  if (!response.ok) {
    throw new Error(`App info failed (${response.status})`);
  }
  return response.json();
}
