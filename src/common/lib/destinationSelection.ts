import type { DestinationSelection, NativeDestination } from "../types/types";

export const NO_DESTINATION: DestinationSelection = { isSelected: false };

export function getDestinationSelection(destination?: NativeDestination): DestinationSelection {
  if (!destination) {
    return NO_DESTINATION;
  }
  return { isSelected: true, destination };
}
