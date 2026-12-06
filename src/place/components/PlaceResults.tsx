import type { ReactElement } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { colors } from "../../common/lib/theme";
import type { NativeDestination } from "../../common/types/types";
import { notFoundTitleOf, PlaceSearchLabel, PlaceSearchStatus } from "../enums/placeSearch";
import { placeKeyOf } from "../lib/placeKey";
import { PlaceResultRow } from "./PlaceResultRow";
import { styles } from "./PlaceResults.styles";
import { RecentPlaces } from "./RecentPlaces";

function PlaceSearchFailure({ title, description, onRetry }: {
  title: string;
  description: string;
  onRetry: () => void;
}): ReactElement {
  return (
    <View style={styles.stateBox}>
      <Text style={styles.stateEmoji}>{PlaceSearchLabel.PLACE_ICON}</Text>
      <Text style={styles.stateTitle}>{title}</Text>
      <Text style={styles.stateDesc}>{description}</Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        style={({ pressed }: PressableStateCallbackType) => [styles.retryButton, pressed && styles.pressed]}
      >
        <Text style={styles.retryButtonText}>{PlaceSearchLabel.RETRY}</Text>
      </Pressable>
    </View>
  );
}

export function PlaceResults({ keyword, recents, results, searchStatus, onRetry, onSelect }: {
  keyword: string;
  recents: NativeDestination[];
  results: NativeDestination[];
  searchStatus: PlaceSearchStatus;
  onRetry: () => void;
  onSelect: (place: NativeDestination) => void;
}): ReactElement {
  switch (searchStatus) {
    case PlaceSearchStatus.KEYWORD_TOO_SHORT:
      return <RecentPlaces recents={recents} onSelect={onSelect} />;
    case PlaceSearchStatus.UNAVAILABLE:
      return (
        <PlaceSearchFailure
          title={PlaceSearchLabel.UNAVAILABLE_TITLE}
          description={PlaceSearchLabel.UNAVAILABLE_DESCRIPTION}
          onRetry={onRetry}
        />
      );
    case PlaceSearchStatus.FAILED:
      return (
        <PlaceSearchFailure
          title={PlaceSearchLabel.FAILED_TITLE}
          description={PlaceSearchLabel.FAILED_DESCRIPTION}
          onRetry={onRetry}
        />
      );
    case PlaceSearchStatus.SEARCHING:
      return (
        <View style={styles.stateBox}>
          <ActivityIndicator size="small" color={colors.blue} />
          <Text style={styles.stateDesc}>{PlaceSearchLabel.SEARCHING}</Text>
        </View>
      );
    case PlaceSearchStatus.FOUND: {
      const rows: ReactElement[] = [];
      for (const place of results) {
        rows.push(<PlaceResultRow key={placeKeyOf(place)} place={place} onPress={() => onSelect(place)} />);
      }
      return (
        <View style={styles.resultList}>{rows}</View>
      );
    }
    case PlaceSearchStatus.NOT_FOUND:
      return (
        <View style={styles.stateBox}>
          <Text style={styles.stateEmoji}>{PlaceSearchLabel.PLACE_ICON}</Text>
          <Text style={styles.stateTitle}>{notFoundTitleOf(keyword)}</Text>
          <Text style={styles.stateDesc}>{PlaceSearchLabel.NOT_FOUND_DESCRIPTION}</Text>
        </View>
      );
    default: {
      const unhandled: never = searchStatus;
      return unhandled;
    }
  }
}
