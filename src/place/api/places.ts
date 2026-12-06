import { api, ApiError } from "../../common/api/httpClient";
import type { PlaceResponseDto } from "../types/dto";

const SERVICE_UNAVAILABLE_STATUS: number = 503;

export class PlaceSearchUnavailableError extends Error {
  constructor() {
    super("장소 검색을 사용할 수 없습니다.");
    this.name = "PlaceSearchUnavailableError";
  }
}

export async function searchPlaces(keyword: string, signal: AbortSignal): Promise<PlaceResponseDto[]> {
  try {
    return await api.get<PlaceResponseDto[]>("/api/places/search", { params: { keyword }, signal });
  } catch (error) {
    if (error instanceof ApiError && error.status === SERVICE_UNAVAILABLE_STATUS) {
      throw new PlaceSearchUnavailableError();
    }
    throw error;
  }
}
