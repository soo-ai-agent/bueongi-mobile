import type { ReactElement } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { BottomSheet } from "../../common/components/BottomSheet";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors, PRESSED_OPACITY } from "../../common/lib/theme";
import { getPlaceKey } from "../../common/lib/placeKey";
import type { RecentPlace } from "../../place/types/place";
import { HomeSheetLabel, HomeShortcutKind } from "../enums/homeSheet";
import type { HomeShortcut } from "../services/homeShortcut";
import {
  RECENT_ICON_SIZE, SHORTCUT_CHEVRON_SIZE, SHORTCUT_ICON_SIZE,
  styles
} from "./HomeSheet.styles";

interface Props {
  shortcut: HomeShortcut;
  recents: RecentPlace[];
  onOpenShortcut: () => void;
  onOpenRecent: (place: RecentPlace) => void;
  onOpenLegal: () => void;
}

const SHORTCUT_CHEVRON: ReactElement = (
  <Icon name={IconName.FORWARD} size={SHORTCUT_CHEVRON_SIZE} color={colors.onPrimaryText} />
);
const GO_ICON: ReactElement = (
  <View style={styles.shortcutIcon}>
    <Icon name={IconName.HOME} size={SHORTCUT_ICON_SIZE} color={colors.onPrimaryText} />
  </View>
);
const ADD_ICON: ReactElement = (
  <View style={styles.shortcutIcon}>
    <Icon name={IconName.HOME_ADD} size={SHORTCUT_ICON_SIZE} color={colors.onPrimaryText} />
  </View>
);
const RECENT_ICON: ReactElement = (
  <View style={styles.recentIcon}>
    <Icon name={IconName.TIME} size={RECENT_ICON_SIZE} color={colors.textDim} />
  </View>
);

function getShortcutIcon(kind: HomeShortcutKind): ReactElement {
  if (kind === HomeShortcutKind.GO) {
    return GO_ICON;
  }
  return ADD_ICON;
}

function HomeShortcutCard({ shortcut, onPress }: { shortcut: HomeShortcut; onPress: () => void }): ReactElement {
  const shortcutIcon: ReactElement = getShortcutIcon(shortcut.kind);
  if (shortcut.kind === HomeShortcutKind.NONE) {
    return <></>;
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={shortcut.title}
      activeOpacity={PRESSED_OPACITY}
      style={styles.shortcut}
    >
      {shortcutIcon}
      <View style={styles.shortcutBody}>
        <Text style={styles.shortcutTitle} numberOfLines={1}>{shortcut.title}</Text>
        <Text style={styles.shortcutSubtitle} numberOfLines={1}>{shortcut.subtitle}</Text>
      </View>
      {SHORTCUT_CHEVRON}
    </TouchableOpacity>
  );
}

function RecentRow({ place, onOpen }: { place: RecentPlace; onOpen: (place: RecentPlace) => void }): ReactElement {
  const hasVisitedLabel: boolean = place.visitedLabel.length > 0;

  return (
    <TouchableOpacity
      onPress={() => onOpen(place)}
      accessibilityRole="button"
      activeOpacity={PRESSED_OPACITY}
      style={styles.recentRow}
    >
      {RECENT_ICON}
      <Text style={styles.recentName} numberOfLines={1}>{place.name}</Text>
      {hasVisitedLabel ? <Text style={styles.recentDate}>{place.visitedLabel}</Text> : <></>}
    </TouchableOpacity>
  );
}

function HomeRecents({ recents, onOpen }: {
  recents: RecentPlace[];
  onOpen: (place: RecentPlace) => void;
}): ReactElement {
  if (recents.length === 0) {
    return <></>;
  }

  const rows: ReactElement[] = [];
  for (const place of recents) {
    rows.push(<RecentRow key={getPlaceKey(place)} place={place} onOpen={onOpen} />);
  }

  return (
    <View>
      <Text style={styles.recentTitle}>{HomeSheetLabel.RECENT_TITLE}</Text>
      {rows}
    </View>
  );
}

export function HomeSheet({ shortcut, recents, onOpenShortcut, onOpenRecent, onOpenLegal }: Props): ReactElement {
  return (
    <BottomSheet>
      <View>
        <Text style={styles.title} accessibilityRole="header">{HomeSheetLabel.TITLE}</Text>
        <Text style={styles.subtitle}>{HomeSheetLabel.SUBTITLE}</Text>
      </View>
      <HomeShortcutCard shortcut={shortcut} onPress={onOpenShortcut} />
      <HomeRecents recents={recents} onOpen={onOpenRecent} />
      <TouchableOpacity
        onPress={onOpenLegal}
        accessibilityRole="link"
        activeOpacity={PRESSED_OPACITY}
        style={styles.legalLink}
      >
        <Text style={styles.legalLinkText}>{HomeSheetLabel.LEGAL_LINK}</Text>
      </TouchableOpacity>
    </BottomSheet>
  );
}
