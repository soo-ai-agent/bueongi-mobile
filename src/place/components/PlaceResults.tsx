import type { ReactElement } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Button } from "../../common/components/Button";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { Icon } from "../../common/components/Icon";
import { ButtonVariant } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";
import type { NativeDestination, UserLocation } from "../../common/types/types";
import { getNotFoundTitle, PlaceSearchLabel, PlaceSearchStatus, getResultCount } from "../enums/placeSearch";
import { getPlaceKey } from "../../common/lib/placeKey";
import { getPlaceDistance } from "../services/placeSearch";
import { PlaceResultRow } from "./PlaceResultRow";
import { STATE_ICON_SIZE, styles } from "./PlaceResults.styles";

const NOT_FOUND_ICON: ReactElement = (
  <View style={styles.stateIcon}>
    <Icon name={IconName.SEARCH_OFF} size={STATE_ICON_SIZE} color={colors.textDim} />
  </View>
);
const FAILURE_ICON: ReactElement = (
  <View style={styles.stateIcon}>
    <Icon name={IconName.WARNING} size={STATE_ICON_SIZE} color={colors.amberLight} />
  </View>
);
const SEARCHING_INDICATOR: ReactElement = <ActivityIndicator size="small" color={colors.primary} />;

function PlaceSearchFailure({ title, description, onRetry }: {
  title: string;
  description: string;
  onRetry: () => void;
}): ReactElement {
  return (
    <View style={styles.stateBox} accessibilityRole="alert">
      {FAILURE_ICON}
      <Text style={styles.stateTitle}>{title}</Text>
      <Text style={styles.stateDesc}>{description}</Text>
      <View style={styles.retry}>
        <Button {...BASIC_BUTTON}
          label={PlaceSearchLabel.RETRY}
          variant={ButtonVariant.SECONDARY}
          icon={IconName.REFRESH}
          onPress={onRetry}
        />
      </View>
    </View>
  );
}

function FoundPlaces({ keyword, userLocation, results, onSelect }: {
  keyword: string;
  userLocation: UserLocation;
  results: NativeDestination[];
  onSelect: (place: NativeDestination) => void;
}): ReactElement {
  const rows: ReactElement[] = [];
  for (const place of results) {
    rows.push(
      <PlaceResultRow
        key={getPlaceKey(place)}
        place={place}
        distance={getPlaceDistance(userLocation, place)}
        keyword={keyword}
        onPress={() => onSelect(place)}
      />
    );
  }

  return (
    <View style={styles.resultList}>
      <Text style={styles.resultCount}>{getResultCount(results.length)}</Text>
      {rows}
    </View>
  );
}

export function PlaceResults({ keyword, userLocation, results, searchStatus, onRetry, onSelect }: {
  keyword: string;
  userLocation: UserLocation;
  results: NativeDestination[];
  searchStatus: PlaceSearchStatus;
  onRetry: () => void;
  onSelect: (place: NativeDestination) => void;
}): ReactElement {
  switch (searchStatus) {
    case PlaceSearchStatus.KEYWORD_TOO_SHORT:
      return <Text style={styles.stateDesc}>{PlaceSearchLabel.KEYWORD_HINT}</Text>;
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
          {SEARCHING_INDICATOR}
          <Text style={styles.stateDesc}>{PlaceSearchLabel.SEARCHING}</Text>
        </View>
      );
    case PlaceSearchStatus.FOUND:
      return <FoundPlaces keyword={keyword} userLocation={userLocation} results={results} onSelect={onSelect} />;
    case PlaceSearchStatus.NOT_FOUND:
      return (
        <View style={styles.stateBox}>
          {NOT_FOUND_ICON}
          <Text style={styles.stateTitle}>{getNotFoundTitle(keyword)}</Text>
          <Text style={styles.stateDesc}>{PlaceSearchLabel.NOT_FOUND_DESCRIPTION}</Text>
        </View>
      );
    default: {
      const unhandled: never = searchStatus;
      return unhandled;
    }
  }
}
