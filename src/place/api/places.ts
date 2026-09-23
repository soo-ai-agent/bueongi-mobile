import { httpClient } from "../../common/api/httpClient";
import type { NativeDestination } from "../../common/types/types";
import type { PlaceResponseDto } from "../types/dto";

export const PLACE_SEARCH_PATH = "/api/places/search";

export async function searchPlaces(
  keyword: string,
  signal: AbortSignal,
): Promise<NativeDestination[]> {
  const trimmed = keyword.trim();
  if (!trimmed) {
    return [];
  }

  const response = await httpClient.get<PlaceResponseDto[]>(PLACE_SEARCH_PATH, {
    params: { keyword: trimmed }, signal
  });
  const seen = new Set<string>();
  const places: NativeDestination[] = [];
  for (const dto of response.data) {
    const key = `${dto.name}|${dto.lat},${dto.lng}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    places.push({ name: dto.name, address: dto.address, lat: dto.lat, lng: dto.lng });
  }
  return places;
}
