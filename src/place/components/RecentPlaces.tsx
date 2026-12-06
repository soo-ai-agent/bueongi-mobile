import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { IconName } from "../../common/enums/icon";
import type { NativeDestination } from "../../common/types/types";
import { PlaceSearchLabel } from "../enums/placeSearch";
import { placeKeyOf } from "../lib/placeKey";
import { PlaceResultRow } from "./PlaceResultRow";
import { styles } from "./RecentPlaces.styles";

const NO_KEYWORD: string = "";

export function RecentPlaces({ recents, onSelect }: {
  recents: NativeDestination[];
  onSelect: (place: NativeDestination) => void;
}): ReactElement {
  const rows: ReactElement[] = [];
  for (const place of recents) {
    rows.push(
      <PlaceResultRow
        key={placeKeyOf(place)}
        place={place}
        icon={IconName.TIME}
        keyword={NO_KEYWORD}
        onPress={() => onSelect(place)}
      />
    );
  }

  return (
    <View style={styles.section}>
      <Text style={styles.hint}>{PlaceSearchLabel.KEYWORD_HINT}</Text>
      <View style={styles.list}>
        <Text style={styles.sectionTitle}>{PlaceSearchLabel.RECENT_TITLE}</Text>
        {recents.length === 0 ? <Text style={styles.emptyText}>{PlaceSearchLabel.RECENT_EMPTY}</Text> : null}
        {rows}
      </View>
    </View>
  );
}
