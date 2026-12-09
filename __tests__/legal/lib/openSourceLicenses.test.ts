import { readFileSync } from "fs";
import { join } from "path";
import { OPEN_SOURCE_LICENSES, type OpenSourceLicense } from "../../../src/legal/lib/openSourceLicenses";

interface AppManifest {
  dependencies: Record<string, string>;
}

interface PackageManifest {
  version: string;
  license: string;
}

const PROJECT_ROOT: string = join(__dirname, "../../..");

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(join(PROJECT_ROOT, path), "utf8"));
}

describe("오픈소스 라이선스 목록", () => {
  const dependencies: Record<string, string> = readJson<AppManifest>("package.json").dependencies;

  it("package.json 의 dependencies 와 이름이 같다", () => {
    const listedNames: string[] = OPEN_SOURCE_LICENSES.map((row: OpenSourceLicense): string => row.name);

    expect(listedNames.sort()).toEqual(Object.keys(dependencies).sort());
  });

  it("설치된 패키지의 버전, 라이선스와 같다", () => {
    const installed: OpenSourceLicense[] = [];
    for (const row of OPEN_SOURCE_LICENSES) {
      const manifest: PackageManifest = readJson<PackageManifest>(`node_modules/${row.name}/package.json`);
      installed.push({ name: row.name, version: manifest.version, license: manifest.license });
    }

    expect(OPEN_SOURCE_LICENSES).toEqual(installed);
  });
});
