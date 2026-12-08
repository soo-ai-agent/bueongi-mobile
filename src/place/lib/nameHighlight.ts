export interface NameHighlight {
  before: string;
  match: string;
  after: string;
}

function getNoHighlight(name: string): NameHighlight {
  return { before: name, match: "", after: "" };
}

export function getNameHighlight(name: string, keyword: string): NameHighlight {
  if (keyword === "") {
    return getNoHighlight(name);
  }

  const lowerName: string = name.toLowerCase();
  const lowerKeyword: string = keyword.toLowerCase();
  const matchStart: number = lowerName.indexOf(lowerKeyword);
  if (matchStart < 0) {
    return getNoHighlight(name);
  }

  const matchEnd: number = matchStart + keyword.length;
  const before: string = name.slice(0, matchStart);
  const match: string = name.slice(matchStart, matchEnd);
  const after: string = name.slice(matchEnd);
  return { before, match, after };
}
