import type { DestinationPick, NativeDestination } from "../types/types";

export const NO_DESTINATION: DestinationPick = { isPicked: false };

export function getDestinationPick(destination?: NativeDestination): DestinationPick {
  if (!destination) {
    return NO_DESTINATION;
  }
  return { isPicked: true, destination };
}
