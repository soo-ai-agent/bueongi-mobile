import { api, ApiError } from "../../common/api/httpClient";
import type { NativeDestination } from "../../common/types/types";
import { placeKeyOf } from "../lib/placeKey";
import type { PlaceResponseDto } from "../types/dto";

const SERVICE_UNAVAILABLE_STATUS: number = 503;

export class PlaceSearchUnavailableError extends Error {
  constructor() {
    super("장소 검색을 사용할 수 없습니다.");
    this.name = "PlaceSearchUnavailableError";
  }
}

export async function searchPlaces(keyword: string, signal: AbortSignal): Promise<NativeDestination[]> {
  let dtos: PlaceResponseDto[];
  try {
    dtos = await api.get<PlaceResponseDto[]>("/api/places/search", { params: { keyword }, signal });
  } catch (error) {
    if (error instanceof ApiError && error.status === SERVICE_UNAVAILABLE_STATUS) {
      throw new PlaceSearchUnavailableError();
    }
    throw error;
  }

  const seen: Set<string> = new Set<string>();
  const places: NativeDestination[] = [];
  for (const dto of dtos) {
    const key: string = placeKeyOf(dto);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    places.push({ name: dto.name, address: dto.address, lat: dto.lat, lng: dto.lng });
  }
  return places;
}
