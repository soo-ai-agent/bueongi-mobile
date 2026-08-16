import { API_BASE_URL } from "../../../shared/lib/config";
import type { NativeDestination } from "../../../shared/types/types";
import type { PlaceResponseDto } from "../../../shared/api/dto";

export const PLACE_SEARCH_PATH = "/api/places/search";

function toDestination(dto: PlaceResponseDto): NativeDestination {
  return {
    name: dto.name,
    address: dto.address,
    lat: dto.lat,
    lng: dto.lng,
  };
}

export function dedupeDestinations(
  places: NativeDestination[],
): NativeDestination[] {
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

  const response = await fetch(
    `${API_BASE_URL}${PLACE_SEARCH_PATH}?keyword=${encodeURIComponent(trimmed)}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    },
  );
  if (!response.ok) {
    throw new Error(`Place search failed (${response.status})`);
  }

  const places: PlaceResponseDto[] = await response.json();
  return dedupeDestinations(places.map(toDestination));
}
