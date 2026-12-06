import type { NativeDestination } from "../../common/types/types";
import { isRegistered } from "../../place/lib/savedPlace";
import type { SavedPlace } from "../../place/types/place";
import { HOME_RECENT_LIMIT, HomeSheetLabel, HomeShortcutKind, registerTitleOf } from "../enums/homeSheet";

export type HomeShortcut =
  | { kind: HomeShortcutKind.NONE }
  | { kind: HomeShortcutKind.GO | HomeShortcutKind.REGISTER; savedPlace: SavedPlace; title: string; subtitle: string };

export interface HomeShortcuts {
  primary: HomeShortcut;
  others: SavedPlace[];
}

export interface HomeShortcutActions {
  onGo: (savedPlace: SavedPlace) => void;
  onRegister: (savedPlace: SavedPlace) => void;
}

const HANGUL_FIRST: number = 0xac00;
const HANGUL_LAST: number = 0xd7a3;
const FINAL_CONSONANT_COUNT: number = 28;
const NO_FINAL_CONSONANT: number = 0;
const RIEUL_FINAL_CONSONANT: number = 8;

export function towardLabelOf(label: string): string {
  const lastCode: number = label.charCodeAt(label.length - 1);
  const isHangul: boolean = lastCode >= HANGUL_FIRST && lastCode <= HANGUL_LAST;
  if (!isHangul) {
    return `${label}(으)로`;
  }
  const finalConsonant: number = (lastCode - HANGUL_FIRST) % FINAL_CONSONANT_COUNT;
  if (finalConsonant === NO_FINAL_CONSONANT || finalConsonant === RIEUL_FINAL_CONSONANT) {
    return `${label}로`;
  }
  return `${label}으로`;
}

function primaryShortcutOf(savedPlace: SavedPlace): HomeShortcut {
  if (isRegistered(savedPlace)) {
    return {
      kind: HomeShortcutKind.GO, savedPlace, title: towardLabelOf(savedPlace.label),
      subtitle: HomeSheetLabel.GO_SUBTITLE
    };
  }
  return {
    kind: HomeShortcutKind.REGISTER, savedPlace, title: registerTitleOf(savedPlace.label),
    subtitle: HomeSheetLabel.REGISTER_SUBTITLE
  };
}

export function homeShortcutsOf(savedPlaces: SavedPlace[]): HomeShortcuts {
  if (savedPlaces.length === 0) {
    return { primary: { kind: HomeShortcutKind.NONE }, others: [] };
  }
  return { primary: primaryShortcutOf(savedPlaces[0]), others: savedPlaces.slice(1).filter(isRegistered) };
}

export function openHomeShortcut(shortcut: HomeShortcut, actions: HomeShortcutActions): void {
  switch (shortcut.kind) {
    case HomeShortcutKind.NONE:
      return;
    case HomeShortcutKind.GO:
      actions.onGo(shortcut.savedPlace);
      return;
    case HomeShortcutKind.REGISTER:
      actions.onRegister(shortcut.savedPlace);
      return;
    default: {
      const unhandled: never = shortcut;
      return unhandled;
    }
  }
}

export function homeRecentsOf(recents: NativeDestination[]): NativeDestination[] {
  return recents.slice(0, HOME_RECENT_LIMIT);
}
