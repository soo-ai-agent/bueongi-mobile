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
