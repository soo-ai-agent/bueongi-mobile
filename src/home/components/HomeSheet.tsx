import type { ReactElement } from "react";
import { Pressable, Text, View, type PressableStateCallbackType } from "react-native";
import { BottomSheet } from "../../common/components/BottomSheet";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { getPlaceKey } from "../../common/lib/placeKey";
import type { RecentPlace } from "../../place/types/place";
import { HomeSheetLabel, HomeShortcutKind } from "../enums/homeSheet";
import type { HomeShortcut } from "../services/homeShortcut";
import { RECENT_ICON_SIZE, SHORTCUT_CHEVRON_SIZE, SHORTCUT_ICON_SIZE, styles } from "./HomeSheet.styles";

interface Props {
  shortcut: HomeShortcut;
  recents: RecentPlace[];
  onOpenShortcut: () => void;
  onOpenRecent: (place: RecentPlace) => void;
  onOpenLegal: () => void;
}

const SHORTCUT_CHEVRON: ReactElement = (
  <Icon name={IconName.FORWARD} size={SHORTCUT_CHEVRON_SIZE} color={colors.primaryInk} />
);
const GO_ICON: ReactElement = (
  <View style={styles.shortcutIcon}>
    <Icon name={IconName.HOME} size={SHORTCUT_ICON_SIZE} color={colors.primaryInk} />
  </View>
);
const REGISTER_ICON: ReactElement = (
  <View style={styles.shortcutIcon}>
    <Icon name={IconName.HOME_ADD} size={SHORTCUT_ICON_SIZE} color={colors.primaryInk} />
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
  return REGISTER_ICON;
}

function HomeShortcutCard({ shortcut, onPress }: { shortcut: HomeShortcut; onPress: () => void }): ReactElement {
  const shortcutIcon: ReactElement = getShortcutIcon(shortcut.kind);
  if (shortcut.kind === HomeShortcutKind.NONE) {
    return <></>;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={shortcut.title}
      style={({ pressed }: PressableStateCallbackType) => [styles.shortcut, getStyleWhen(pressed, styles.pressed)]}
    >
      {shortcutIcon}
      <View style={styles.shortcutBody}>
        <Text style={styles.shortcutTitle} numberOfLines={1}>{shortcut.title}</Text>
        <Text style={styles.shortcutSubtitle} numberOfLines={1}>{shortcut.subtitle}</Text>
      </View>
      {SHORTCUT_CHEVRON}
    </Pressable>
  );
}

function RecentRow({ place, onOpen }: { place: RecentPlace; onOpen: (place: RecentPlace) => void }): ReactElement {
  const hasVisitedLabel: boolean = place.visitedLabel.length > 0;

  return (
    <Pressable
      onPress={() => onOpen(place)}
      accessibilityRole="button"
      style={({ pressed }: PressableStateCallbackType) => [styles.recentRow, getStyleWhen(pressed, styles.pressed)]}
    >
      {RECENT_ICON}
      <Text style={styles.recentName} numberOfLines={1}>{place.name}</Text>
      {hasVisitedLabel ? <Text style={styles.recentDate}>{place.visitedLabel}</Text> : <></>}
    </Pressable>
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
      <Pressable
        onPress={onOpenLegal}
        accessibilityRole="link"
        style={({ pressed }: PressableStateCallbackType) => [styles.legalLink, getStyleWhen(pressed, styles.pressed)]}
      >
        <Text style={styles.legalLinkText}>{HomeSheetLabel.LEGAL_LINK}</Text>
      </Pressable>
    </BottomSheet>
  );
}
