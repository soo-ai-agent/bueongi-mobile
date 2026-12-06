export enum RouteTextSymbol {
  SEPARATOR = " · ",
}

export function endpointsOf(originName: string, destinationName: string): string {
  return `${originName} → ${destinationName}`;
}

export function routeMetaOf(time: string, dist: string): string {
  return `${time}${RouteTextSymbol.SEPARATOR}${dist}`;
}
