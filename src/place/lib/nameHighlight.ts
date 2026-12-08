export interface NameHighlight {
  before: string;
  match: string;
  after: string;
}

export function nameHighlightOf(name: string, keyword: string): NameHighlight {
  const lowerKeyword: string = keyword.toLowerCase();
  const matchStart: number = keyword === "" ? -1 : name.toLowerCase().indexOf(lowerKeyword);
  if (matchStart < 0) {
    return { before: name, match: "", after: "" };
  }
  const matchEnd: number = matchStart + keyword.length;
  return { before: name.slice(0, matchStart), match: name.slice(matchStart, matchEnd), after: name.slice(matchEnd) };
}
