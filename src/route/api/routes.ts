import { api, ApiError } from "../../common/api/httpClient";
import type { RouteRequestDto, SafeRouteResponseDto } from "../types/dto";

const SERVICE_UNAVAILABLE_STATUS: number = 503;

export class RouteSearchUnavailableError extends Error {
  constructor() {
    super("route search unavailable");
    this.name = "RouteSearchUnavailableError";
  }
}

export async function requestSafeRoutes(body: RouteRequestDto, signal?: AbortSignal): Promise<SafeRouteResponseDto[]> {
  try {
    return await api.post<SafeRouteResponseDto[]>("/api/routes", body, { signal });
  } catch (error) {
    if (error instanceof ApiError && error.status === SERVICE_UNAVAILABLE_STATUS) {
      throw new RouteSearchUnavailableError();
    }
    throw error;
  }
}
