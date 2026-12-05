export interface Place {
  name: string;
  address: string;
  lat: number;
  lng: number;
}
export interface SavedPlace {
  id: string;
  icon: string;
  label: string;
  place: Place;
}

export type DestinationSelection = { isSelected: false } | { isSelected: true; destination: Place };
