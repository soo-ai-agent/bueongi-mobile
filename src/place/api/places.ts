import axios, { type AxiosResponse } from "axios";
import { httpClient } from "../../common/api/httpClient";
import type { NativeDestination } from "../../common/types/types";
import type { PlaceResponseDto } from "../types/dto";

const PLACE_SEARCH_PATH: string = "/api/places/search";

/** 서버가 외부 장소 검색을 쓸 수 없다고 알린 상태(503). 재시도하면 풀릴 수 있다. */
export class PlaceSearchUnavailableError extends Error {
  constructor() {
    super("장소 검색을 사용할 수 없습니다.");
    this.name = "PlaceSearchUnavailableError";
  }
}

export async function searchPlaces(
  keyword: string,
  signal: AbortSignal,
): Promise<NativeDestination[]> {
  const trimmed: string = keyword.trim();
  if (!trimmed) {
    return [];
  }

  let response: AxiosResponse<PlaceResponseDto[]>;
  try {
    response = await httpClient.get<PlaceResponseDto[]>(PLACE_SEARCH_PATH, {
      params: { keyword: trimmed }, signal
    });
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 503) {
      throw new PlaceSearchUnavailableError();
    }
    throw error;
  }

  const seen = new Set<string>();
  const places: NativeDestination[] = [];
  for (const dto of response.data) {
    const key: string = `${dto.name}|${dto.lat},${dto.lng}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    places.push({ name: dto.name, address: dto.address, lat: dto.lat, lng: dto.lng });
  }
  return places;
}
