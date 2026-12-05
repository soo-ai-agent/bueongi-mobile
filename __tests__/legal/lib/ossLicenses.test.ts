import { readFileSync } from "fs";
import { join } from "path";
import { OSS_LICENSES, type OssLicense } from "../../../src/legal/lib/ossLicenses";

interface AppManifest {
  dependencies: Record<string, string>;
}

interface PackageManifest {
  license: string;
}

const PROJECT_ROOT: string = join(__dirname, "../../..");

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(join(PROJECT_ROOT, path), "utf8"));
}

describe("오픈소스 라이선스 목록", () => {
  const dependencies: Record<string, string> = readJson<AppManifest>("package.json").dependencies;

  it("package.json 의 dependencies 와 이름, 버전이 같다", () => {
    const listed: Record<string, string> = {};
    for (const row of OSS_LICENSES) {
      listed[row.name] = row.version;
    }

    expect(listed).toEqual(dependencies);
    expect(OSS_LICENSES).toHaveLength(Object.keys(dependencies).length);
  });

  it("설치된 패키지가 밝힌 라이선스와 같다", () => {
    const installed: OssLicense[] = [];
    for (const row of OSS_LICENSES) {
      const manifest: PackageManifest = readJson<PackageManifest>(`node_modules/${row.name}/package.json`);
      installed.push({ ...row, license: manifest.license });
    }

    expect(OSS_LICENSES).toEqual(installed);
  });
});
