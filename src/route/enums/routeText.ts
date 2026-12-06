export enum RouteTextSymbol {
  SEPARATOR = " · ",
}

export function routeMetaOf(time: string, dist: string): string {
  return `${time}${RouteTextSymbol.SEPARATOR}${dist}`;
}
