import type { ReactElement } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { BottomSheet } from "../../common/components/BottomSheet";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors, PRESSED_OPACITY } from "../../common/lib/theme";
import { HomeSheetLabel, HomeShortcutKind } from "../enums/homeSheet";
import type { HomeShortcut } from "../services/homeShortcut";
import { LEGAL_LINK_TOUCH_SPACE, SHORTCUT_CHEVRON_SIZE, SHORTCUT_EDIT_SIZE, SHORTCUT_ICON_SIZE, styles } from "./HomeSheet.styles";

interface Props {
  shortcut: HomeShortcut;
  onOpenShortcut: () => void;
  onEditHome: () => void;
  onOpenLegal: () => void;
}

function getShortcutIcon(kind: HomeShortcutKind): ReactElement {
  if (kind === HomeShortcutKind.GO) {
    return (
      <View style={styles.shortcutIcon}>
        <Icon name={IconName.HOME} size={SHORTCUT_ICON_SIZE} color={colors.onPrimaryText} />
      </View>
    );
  }
  return (
    <View style={styles.shortcutIcon}>
      <Icon name={IconName.HOME_ADD} size={SHORTCUT_ICON_SIZE} color={colors.onPrimaryText} />
    </View>
  );
}

function HomeShortcutCard({ shortcut, onPress, onEdit }: {
  shortcut: HomeShortcut;
  onPress: () => void;
  onEdit: () => void;
}): ReactElement {
  const shortcutIcon: ReactElement = getShortcutIcon(shortcut.kind);
  if (shortcut.kind === HomeShortcutKind.NONE) {
    return <></>;
  }

  const isHomeSaved: boolean = shortcut.kind === HomeShortcutKind.GO;

  return (
    <View style={styles.shortcut}>
      <TouchableOpacity
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={shortcut.title}
        activeOpacity={PRESSED_OPACITY}
        style={styles.shortcutMain}
      >
        {shortcutIcon}
        <View style={styles.shortcutBody}>
          <Text style={styles.shortcutTitle} numberOfLines={1}>{shortcut.title}</Text>
          <Text style={styles.shortcutSubtitle} numberOfLines={1}>{shortcut.subtitle}</Text>
        </View>
        {isHomeSaved ? <></> : (
          <Icon name={IconName.FORWARD} size={SHORTCUT_CHEVRON_SIZE} color={colors.onPrimaryText} />
        )}
      </TouchableOpacity>
      {isHomeSaved ? (
        <TouchableOpacity
          onPress={onEdit}
          accessibilityRole="button"
          accessibilityLabel={HomeSheetLabel.EDIT_HOME}
          activeOpacity={PRESSED_OPACITY}
          style={styles.shortcutEdit}
        >
          <Icon name={IconName.EDIT} size={SHORTCUT_EDIT_SIZE} color={colors.onPrimaryText} />
        </TouchableOpacity>
      ) : <></>}
    </View>
  );
}

export function HomeSheet({ shortcut, onOpenShortcut, onEditHome, onOpenLegal }: Props): ReactElement {
  return (
    <BottomSheet>
      <View>
        <Text style={styles.title} accessibilityRole="header">{HomeSheetLabel.TITLE}</Text>
        <Text style={styles.subtitle}>{HomeSheetLabel.SUBTITLE}</Text>
      </View>
      <HomeShortcutCard shortcut={shortcut} onPress={onOpenShortcut} onEdit={onEditHome} />
      <TouchableOpacity
        onPress={onOpenLegal}
        hitSlop={LEGAL_LINK_TOUCH_SPACE}
        accessibilityRole="link"
        activeOpacity={PRESSED_OPACITY}
        style={styles.legalLink}
      >
        <Text style={styles.legalLinkText}>{HomeSheetLabel.LEGAL_LINK}</Text>
      </TouchableOpacity>
    </BottomSheet>
  );
}
