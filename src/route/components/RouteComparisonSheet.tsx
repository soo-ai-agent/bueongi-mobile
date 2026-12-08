import type { ReactElement } from "react";
import { Text, View, type ViewStyle } from "react-native";
import { Button } from "../../common/components/Button";
import { Icon } from "../../common/components/Icon";
import { OwlSprite } from "../../common/components/OwlSprite";
import { ButtonVariant } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import type { RouteType } from "../../common/enums/route";
import { colors } from "../../common/lib/theme";
import type { RouteOption } from "../../common/types/types";
import { startLabelOf, RouteComparisonLabel, RouteSheetStatus } from "../enums/routeComparison";
import type { PreviewRoute, RouteCard, RouteSheet } from "../types/routeComparison";
import { mapSheetStyles } from "./MapChrome.styles";
import { RouteOptionCard } from "./RouteOptionCard";
import { FAILED_ICON_SIZE, NOTE_ICON_SIZE, styles } from "./RouteComparisonSheet.styles";

interface Props {
  sheet: RouteSheet;
  routeCards: RouteCard[];
  previewRoute: PreviewRoute;
  requestOrigin: () => Promise<void>;
  pickOrigin: () => void;
  changeDestination: () => void;
  searchByMainRoad: () => void;
  selectPreviewType: (routeType: RouteType) => void;
  startRoute: (option: RouteOption) => Promise<void>;
}

const SKELETON_CARDS: ReactElement[] = [
  { name: styles.skeletonNameFirst, spots: styles.skeletonSpotsFirst },
  { name: styles.skeletonNameSecond, spots: styles.skeletonSpotsSecond },
  { name: styles.skeletonNameThird, spots: styles.skeletonSpotsThird },
].map((bars: { name: ViewStyle; spots: ViewStyle }, index: number): ReactElement => (
  <View key={index} style={styles.skeletonCard}>
    <View style={styles.skeletonHeader}>
      <View style={bars.name} />
      <View style={styles.skeletonTime} />
    </View>
    <View style={bars.spots} />
  </View>
));

const LOADING_BODY: ReactElement = (
  <>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.cards}>
      {SKELETON_CARDS}
    </View>
    <View style={styles.loadingCta}>
      <Text style={styles.loadingCtaText}>{RouteComparisonLabel.LOADING_CTA}</Text>
    </View>
  </>
);

const NO_DATA_ICON: ReactElement = <Icon name={IconName.INFO} size={NOTE_ICON_SIZE} color={colors.apricot} />;

const FAILED_ICON: ReactElement = (
  <View style={styles.failedIcon}>
    <Icon name={IconName.ROUTE} size={FAILED_ICON_SIZE} color={colors.primary} />
  </View>
);

function requestLabelOf(isLocating: boolean): string {
  if (isLocating) {
    return RouteComparisonLabel.LOCATING;
  }
  return RouteComparisonLabel.REQUEST_ORIGIN;
}

export function RouteComparisonSheet({
  sheet, routeCards, previewRoute, requestOrigin, pickOrigin, changeDestination, searchByMainRoad,
  selectPreviewType, startRoute
}: Props): ReactElement {
  switch (sheet.status) {
    case RouteSheetStatus.ORIGIN_NEEDED: {
      const requestLabel: string = requestLabelOf(sheet.isLocating);
      const errorText = (): ReactElement | null => {
        if (sheet.errorMessage === "") {
          return null;
        }
        return <Text style={styles.errorText}>{sheet.errorMessage}</Text>;
      };
      return (
        <>
          <View style={styles.textBlock}>
            <Text style={mapSheetStyles.title}>{RouteComparisonLabel.ORIGIN_TITLE}</Text>
            <Text style={styles.description}>{RouteComparisonLabel.ORIGIN_DESCRIPTION}</Text>
            {errorText()}
          </View>
          <View style={styles.buttons}>
            <Button
              label={requestLabel}
              onPress={(): void => void requestOrigin()}
              disabled={sheet.isLocating}
            />
            <Button label={RouteComparisonLabel.PICK_ORIGIN} variant={ButtonVariant.TEXT} onPress={pickOrigin} />
          </View>
        </>
      );
    }
    case RouteSheetStatus.LOADING:
      return (
        <>
          <View accessibilityRole="progressbar" style={styles.loadingHead}>
            <OwlSprite style={styles.owl} active />
            <View style={styles.loadingTexts}>
              <Text style={mapSheetStyles.title}>{RouteComparisonLabel.LOADING_TITLE}</Text>
              <Text style={styles.loadingDescription}>{RouteComparisonLabel.LOADING_DESCRIPTION}</Text>
            </View>
          </View>
          {LOADING_BODY}
        </>
      );
    case RouteSheetStatus.FAILED: {
      const mainRoadButton = (): ReactElement | null => {
        if (!sheet.canRetry) {
          return null;
        }
        return (
          <Button
            label={RouteComparisonLabel.SEARCH_BY_MAIN_ROAD}
            variant={ButtonVariant.SECONDARY}
            onPress={searchByMainRoad}
          />
        );
      };
      return (
        <View style={styles.failed}>
          <View accessibilityRole="alert" style={styles.textBlock}>
            {FAILED_ICON}
            <Text style={mapSheetStyles.title}>{RouteComparisonLabel.FAILED_TITLE}</Text>
            <Text style={styles.description}>{sheet.message}</Text>
          </View>
          <View style={styles.buttons}>
            <Button label={RouteComparisonLabel.SEARCH_AGAIN} onPress={changeDestination} />
            {mainRoadButton()}
          </View>
        </View>
      );
    }
    case RouteSheetStatus.ROUTES: {
      const cards: ReactElement[] = [];
      for (const card of routeCards) {
        cards.push(
          <RouteOptionCard key={card.option.id} {...card} onPreview={() => selectPreviewType(card.option.type)} />,
        );
      }
      const noDataNoteView = (): ReactElement | null => {
        if (sheet.noDataNote === "") {
          return null;
        }
        return (
          <View accessibilityRole="text" style={styles.noDataNote}>
            {NO_DATA_ICON}
            <Text style={styles.noDataNoteText}>{sheet.noDataNote}</Text>
          </View>
        );
      };
      const startButton = (): ReactElement | null => {
        if (!previewRoute.hasRoute) {
          return null;
        }
        return (
          <Button
            label={startLabelOf(previewRoute.route.type)}
            onPress={(): void => void startRoute(previewRoute.route)}
          />
        );
      };
      return (
        <>
          <Text style={mapSheetStyles.title}>{RouteComparisonLabel.SHEET_TITLE}</Text>
          {noDataNoteView()}
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel={RouteComparisonLabel.ROUTE_GROUP}
            style={styles.cards}
          >
            {cards}
          </View>
          {startButton()}
        </>
      );
    }
    default: {
      const unhandled: never = sheet;
      return unhandled;
    }
  }
}
