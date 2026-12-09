import { api, ApiError } from "../../common/api/httpClient";
import type { RouteRequestDto, SafeRouteResponseDto } from "../types/dto";

const SERVER_DOWN_STATUS: number = 503;

export class RouteSearchDownError extends Error {
  constructor() {
    super("route search unavailable");
    this.name = "RouteSearchDownError";
  }
}

export async function loadSafeRoutes(body: RouteRequestDto, signal: AbortSignal): Promise<SafeRouteResponseDto[]> {
  try {
    return await api.post<SafeRouteResponseDto[]>("/api/routes", body, { signal });
  } catch (error) {
    if (error instanceof ApiError && error.status === SERVER_DOWN_STATUS) {
      throw new RouteSearchDownError();
    }
    throw error;
  }
}
