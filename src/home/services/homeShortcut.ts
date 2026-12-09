import type { NativeDestination } from "../../common/types/types";
import type { RecentPlace } from "../../place/types/place";
import { HomeAddressStatus } from "../../place/enums/place";
import type { HomeAddress } from "../../place/types/place";
import { saveDestination } from "../../place/services/placePick";
import { HOME_RECENT_LIMIT, HomeSheetLabel, HomeShortcutKind } from "../enums/homeSheet";

export type HomeShortcut =
  | { kind: HomeShortcutKind.NONE }
  | { kind: HomeShortcutKind.ADD; title: string; subtitle: string }
  | { kind: HomeShortcutKind.GO; place: NativeDestination; title: string; subtitle: string };

interface HomeShortcutActions {
  onGo: (place: NativeDestination) => void;
  onAdd: () => void;
}

export function getHomeShortcut(homeAddress: HomeAddress): HomeShortcut {
  switch (homeAddress.status) {
    case HomeAddressStatus.LOADING:
      return { kind: HomeShortcutKind.NONE };
    case HomeAddressStatus.NONE:
      return {
        kind: HomeShortcutKind.ADD,
        title: HomeSheetLabel.ADD_TITLE,
        subtitle: HomeSheetLabel.ADD_SUBTITLE
      };
    case HomeAddressStatus.SAVED:
      return {
        kind: HomeShortcutKind.GO,
        place: homeAddress.place,
        title: HomeSheetLabel.GO_TITLE,
        subtitle: HomeSheetLabel.GO_SUBTITLE
      };
    default: {
      const missed: never = homeAddress;
      return missed;
    }
  }
}

export function openHomeShortcut(shortcut: HomeShortcut, actions: HomeShortcutActions): void {
  switch (shortcut.kind) {
    case HomeShortcutKind.NONE:
      return;
    case HomeShortcutKind.GO:
      actions.onGo(shortcut.place);
      return;
    case HomeShortcutKind.ADD:
      actions.onAdd();
      return;
    default: {
      const missed: never = shortcut;
      return missed;
    }
  }
}

export function getHomeRecents(recents: RecentPlace[]): RecentPlace[] {
  return recents.slice(0, HOME_RECENT_LIMIT);
}

export function openHomeDestination(place: NativeDestination, openRoute: (place: NativeDestination) => void): void {
  void saveDestination(place, openRoute);
}
