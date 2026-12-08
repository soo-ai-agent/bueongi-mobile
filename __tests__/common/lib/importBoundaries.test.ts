import { readdirSync, readFileSync, type Dirent } from "fs";
import { dirname, join, normalize, relative, sep } from "path";

const SRC_ROOT: string = join(__dirname, "../../../src");
const LAYER_ORDER: string[] = ["screens", "components", "hooks", "services", "api", "lib"];
const SHARED_LAYERS: string[] = ["types", "enums"];
const SCREEN_REACHABLE_LAYERS: string[] = ["screens", "components", "hooks"];
const APP_REACHABLE_LAYERS: string[] = ["screens", ...SHARED_LAYERS];
const IMPORT_PATTERN: RegExp = /from "(\.[^"]+)"/g;

interface SourceLocation {
  domain: string;
  layer: string;
}

interface ImportEdge {
  file: string;
  specifier: string;
  from: SourceLocation;
  to: SourceLocation;
}

function sourceFilesIn(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry: Dirent<string>): string[] => {
    const path: string = join(directory, entry.name);
    if (entry.isDirectory()) {
      return sourceFilesIn(path);
    }
    return /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

function locationOf(path: string): SourceLocation {
  const [domain = "", layer = ""]: string[] = relative(SRC_ROOT, path).split(sep);
  return { domain, layer };
}

function isInsideSrc(path: string): boolean {
  return !relative(SRC_ROOT, path).startsWith("..");
}

function importEdgesOf(file: string): ImportEdge[] {
  const source: string = readFileSync(file, "utf8");
  return [...source.matchAll(IMPORT_PATTERN)]
    .map((match: RegExpExecArray): string => match[1])
    .filter((specifier: string): boolean => isInsideSrc(normalize(join(dirname(file), specifier))))
    .map((specifier: string): ImportEdge => ({
      file: relative(SRC_ROOT, file),
      specifier,
      from: locationOf(file),
      to: locationOf(normalize(join(dirname(file), specifier))),
    }));
}

function isDomain(domain: string): boolean {
  return domain !== "app" && domain !== "common";
}

function isAllowed({ from, to }: ImportEdge): boolean {
  if (to.domain === "common") {
    return true;
  }
  if (from.domain === "common") {
    return false;
  }
  if (from.domain === "app") {
    return to.domain === "app" || APP_REACHABLE_LAYERS.includes(to.layer);
  }
  if (!isDomain(to.domain)) {
    return false;
  }
  if (SHARED_LAYERS.includes(to.layer)) {
    return true;
  }
  if (from.domain === to.domain) {
    return LAYER_ORDER.indexOf(from.layer) <= LAYER_ORDER.indexOf(to.layer) && !SHARED_LAYERS.includes(from.layer);
  }
  if (from.layer === to.layer) {
    return true;
  }
  return from.layer === "screens" && SCREEN_REACHABLE_LAYERS.includes(to.layer);
}

function describeEdge({ file, specifier }: ImportEdge): string {
  return `${file} -> ${specifier}`;
}

describe("import 경계", () => {
  const edges: ImportEdge[] = sourceFilesIn(SRC_ROOT).flatMap(importEdgesOf);

  it("src 의 import 를 읽는다", () => {
    expect(edges.length).toBeGreaterThan(0);
  });

  it("층과 도메인 경계를 넘는 import 가 없다", () => {
    const violations: string[] = edges.filter((edge: ImportEdge): boolean => !isAllowed(edge)).map(describeEdge);

    expect(violations).toEqual([]);
  });

  it("경계를 어긴 import 를 잡아낸다", () => {
    const edgeOf = (file: string, specifier: string): ImportEdge => ({
      file, specifier, from: locationOf(join(SRC_ROOT, file)),
      to: locationOf(normalize(join(SRC_ROOT, dirname(file), specifier))),
    });

    expect(isAllowed(edgeOf("app/Router.tsx", "../onboarding/hooks/useEntryFlow"))).toBe(false);
    expect(isAllowed(edgeOf("app/Router.tsx", "../home/screens/HomeScreen"))).toBe(true);
    expect(isAllowed(edgeOf("home/screens/HomeScreen.tsx", "../../place/services/placeSelection"))).toBe(false);
    expect(isAllowed(edgeOf("home/screens/HomeScreen.tsx", "../../place/hooks/useHomeAddress"))).toBe(true);
    expect(isAllowed(edgeOf("home/services/home.ts", "../hooks/useHome"))).toBe(false);
    expect(isAllowed(edgeOf("common/lib/tool.ts", "../../place/lib/placeKey"))).toBe(false);
    expect(isAllowed(edgeOf("place/types/place.ts", "../lib/placeKey"))).toBe(false);
  });
});
