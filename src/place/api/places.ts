import { httpClient } from "../../common/api/httpClient";
import type { NativeDestination } from "../../common/types/types";
import type { PlaceResponseDto } from "../types/dto";

export const PLACE_SEARCH_PATH = "/api/places/search";

function toDestination(dto: PlaceResponseDto): NativeDestination {
  return {
    name: dto.name, address: dto.address, lat: dto.lat, lng: dto.lng
  };
}

export function dedupeDestinations(places: NativeDestination[]): NativeDestination[] {
  const seen = new Set<string>();
  return places.filter((place) => {
    const key = `${place.name}|${place.lat},${place.lng}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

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
  return dedupeDestinations(response.data.map(toDestination));
}
