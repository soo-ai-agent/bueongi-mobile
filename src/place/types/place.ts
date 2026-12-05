import type { NativeDestination } from "../../common/types/types";

export interface SavedPlace {
  id: string;
  icon: string;
  label: string;
  place: NativeDestination;
}

export type DestinationSelection = { isSelected: false } | { isSelected: true; destination: NativeDestination };
