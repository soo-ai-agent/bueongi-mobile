import { api, ApiError } from "../../common/api/httpClient";
import type { PlaceResponseDto } from "../types/dto";

const SERVER_DOWN_STATUS: number = 503;

export class PlaceSearchDownError extends Error {
  constructor() {
    super("장소 검색을 사용할 수 없습니다.");
    this.name = "PlaceSearchDownError";
  }
}

export async function findPlaces(keyword: string, signal: AbortSignal): Promise<PlaceResponseDto[]> {
  try {
    return await api.get<PlaceResponseDto[]>("/api/places/search", { params: { keyword }, signal });
  } catch (error) {
    if (error instanceof ApiError && error.status === SERVER_DOWN_STATUS) {
      throw new PlaceSearchDownError();
    }
    throw error;
  }
}
