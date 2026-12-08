import type { NativeDestination } from "../../common/types/types";
import type { RecentPlace } from "../../place/types/place";
import { HomeAddressStatus } from "../../place/enums/place";
import type { HomeAddress } from "../../place/types/place";
import { selectDestination } from "../../place/services/placeSelection";
import { HOME_RECENT_LIMIT, HomeSheetLabel, HomeShortcutKind } from "../enums/homeSheet";

export type HomeShortcut =
  | { kind: HomeShortcutKind.NONE }
  | { kind: HomeShortcutKind.REGISTER; title: string; subtitle: string }
  | { kind: HomeShortcutKind.GO; place: NativeDestination; title: string; subtitle: string };

export interface HomeShortcutActions {
  onGo: (place: NativeDestination) => void;
  onRegister: () => void;
}

export function getHomeShortcut(homeAddress: HomeAddress): HomeShortcut {
  switch (homeAddress.status) {
    case HomeAddressStatus.LOADING:
      return { kind: HomeShortcutKind.NONE };
    case HomeAddressStatus.NONE:
      return {
        kind: HomeShortcutKind.REGISTER,
        title: HomeSheetLabel.REGISTER_TITLE,
        subtitle: HomeSheetLabel.REGISTER_SUBTITLE
      };
    case HomeAddressStatus.REGISTERED:
      return {
        kind: HomeShortcutKind.GO,
        place: homeAddress.place,
        title: HomeSheetLabel.GO_TITLE,
        subtitle: HomeSheetLabel.GO_SUBTITLE
      };
    default: {
      const unhandled: never = homeAddress;
      return unhandled;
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
    case HomeShortcutKind.REGISTER:
      actions.onRegister();
      return;
    default: {
      const unhandled: never = shortcut;
      return unhandled;
    }
  }
}

export function getHomeRecents(recents: RecentPlace[]): RecentPlace[] {
  return recents.slice(0, HOME_RECENT_LIMIT);
}

export function openHomeDestination(place: NativeDestination, openRoute: (place: NativeDestination) => void): void {
  void selectDestination(place, openRoute);
}
