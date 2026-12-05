export const DEFAULT_SAVED_PLACE_ICON: string = "📍";

export function savedPlaceIconOf(formIcon: string): string {
  const icon: string = formIcon.trim();
  if (icon === "") {
    return DEFAULT_SAVED_PLACE_ICON;
  }
  return icon;
}

export function savedPlaceLabelOf(formLabel: string): string {
  return formLabel.trim();
}
