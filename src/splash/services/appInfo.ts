import { requestAppInfo, type ServerInfo } from "../api/appInfo";
import { AppInfoStatus } from "../enums/appInfo";
import type { AppInfoResult } from "../types/appInfo";

/** 서버의 버전 정보를 불러옵니다. */
export async function getAppInfo(): Promise<AppInfoResult> {
  try {
    const data: ServerInfo = await requestAppInfo();
    return {
      status: AppInfoStatus.SUCCESS,
      serverVersion: data.serverVersion ?? "",
    };
  } catch {
    return { status: AppInfoStatus.FAILED };
  }
}
