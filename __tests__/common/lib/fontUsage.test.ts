import { readdirSync, readFileSync } from "fs";
import { join } from "path";

const SRC_ROOT: string = join(__dirname, "../../../src");
const TEXT_STYLE: RegExp = /\{[^{}]*fontSize:[^{}]*\}/g;

function sourceFiles(directory: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path: string = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...sourceFiles(path));
    } else if (/\.tsx?$/.test(entry.name)) {
      files.push(path);
    }
  }
  return files;
}

describe("글꼴 적용", () => {
  const sources: [string, string][] = sourceFiles(SRC_ROOT)
    .filter((path: string): boolean => !path.endsWith("theme.ts"))
    .map((path: string): [string, string] => [path, readFileSync(path, "utf8")]);

  it("fontWeight 를 직접 쓰지 않고 font 토큰을 쓴다", () => {
    const offenders: string[] = sources.filter((
      [, text]: [string, string],
    ) => /fontWeight:/.test(text)).map(([path]: [string, string]) => path);

    expect(offenders).toEqual([]);
  });

  it("글자 크기를 정한 스타일은 font 토큰으로 글꼴도 정한다", () => {
    const offenders: string[] = [];
    for (const [path, text] of sources) {
      const styles: string[] = text.match(TEXT_STYLE) ?? [];
      if (styles.some((style: string): boolean => !style.includes("...font."))) {
        offenders.push(path);
      }
    }

    expect(offenders).toEqual([]);
  });
});
