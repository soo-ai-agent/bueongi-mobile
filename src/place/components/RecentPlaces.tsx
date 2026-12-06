import type { ReactElement } from "react";
import { Text, View } from "react-native";
import type { NativeDestination } from "../../common/types/types";
import { PlaceSearchLabel } from "../enums/placeSearch";
import { placeKeyOf } from "../lib/placeKey";
import { PlaceResultRow } from "./PlaceResultRow";
import { styles } from "./RecentPlaces.styles";

export function RecentPlaces({ recents, onSelect }: {
  recents: NativeDestination[];
  onSelect: (place: NativeDestination) => void;
}): ReactElement {
  const rows: ReactElement[] = [];
  for (const place of recents) {
    rows.push(<PlaceResultRow key={placeKeyOf(place)} place={place} onPress={() => onSelect(place)} />);
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{PlaceSearchLabel.RECENT_TITLE}</Text>
      {recents.length === 0 && <Text style={styles.emptyText}>{PlaceSearchLabel.RECENT_EMPTY}</Text>}
      {rows}
    </View>
  );
}
