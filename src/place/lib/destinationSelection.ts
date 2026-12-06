import type { NativeDestination } from "../../common/types/types";
import type { DestinationSelection } from "../types/place";

export const NO_DESTINATION: DestinationSelection = { isSelected: false };

export function destinationSelectionOf(destination?: NativeDestination): DestinationSelection {
  if (!destination) {
    return NO_DESTINATION;
  }
  return { isSelected: true, destination };
}
