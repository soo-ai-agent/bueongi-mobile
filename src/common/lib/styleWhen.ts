export function styleWhen<T>(isOn: boolean, style: T): T | null {
  if (isOn) {
    return style;
  }
  return null;
}
