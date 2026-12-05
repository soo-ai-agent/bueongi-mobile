import axios, { type AxiosResponse } from "axios";
import { httpClient } from "../../common/api/httpClient";
import type { NativeDestination } from "../../common/types/types";
import { placeKeyOf } from "../lib/placeKey";
import type { PlaceResponseDto } from "../types/dto";

const PLACE_SEARCH_PATH = "/api/places/search";
const SERVICE_UNAVAILABLE_STATUS = 503;

export class PlaceSearchUnavailableError extends Error {
  constructor() {
    super("장소 검색을 사용할 수 없습니다.");
    this.name = "PlaceSearchUnavailableError";
  }
}

export async function searchPlaces(keyword: string, signal: AbortSignal): Promise<NativeDestination[]> {
  let response: AxiosResponse<PlaceResponseDto[]>;
  try {
    response = await httpClient.get<PlaceResponseDto[]>(PLACE_SEARCH_PATH, { params: { keyword }, signal });
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === SERVICE_UNAVAILABLE_STATUS) {
      throw new PlaceSearchUnavailableError();
    }
    throw error;
  }

  const seen = new Set<string>();
  const places: NativeDestination[] = [];
  for (const dto of response.data) {
    const key = placeKeyOf(dto);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    places.push({ name: dto.name, address: dto.address, lat: dto.lat, lng: dto.lng });
  }
  return places;
}
