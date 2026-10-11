export interface SavedPlace {
  name: string;
  address: string;
  lat: number;
  lng: number;
}
export interface SavedPlaceSlot {
  id: string;
  icon: string;
  label: string;
  place: SavedPlace;
}
