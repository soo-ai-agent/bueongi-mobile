import type { ReactElement } from "react";
import { Text, View, type ViewStyle } from "react-native";
import { Button } from "../../common/components/Button";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { Icon } from "../../common/components/Icon";
import { FlyingOwl } from "../../common/components/FlyingOwl";
import { ButtonKind } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import type { RouteType } from "../../common/enums/route";
import { colors } from "../../common/lib/theme";
import type { RouteOption } from "../../common/types/types";
import { getStartLabel, RouteCompareLabel, RouteSheetStatus } from "../enums/routeCompare";
import type { PreviewRoute, RouteCard, RouteSheet } from "../types/routeCompare";
import { mapSheetStyles } from "./MapChrome.styles";
import { RouteOptionCard } from "./RouteOptionCard";
import { FAILED_ICON_SIZE, NOTE_ICON_SIZE, styles } from "./RouteCompareSheet.styles";

interface Props {
  sheet: RouteSheet;
  routeCards: RouteCard[];
  previewRoute: PreviewRoute;
  loadOrigin: () => Promise<void>;
  pickOrigin: () => void;
  openDestinationChange: () => void;
  findByMainRoad: () => void;
  pickPreviewType: (routeType: RouteType) => void;
  startRoute: (option: RouteOption) => Promise<void>;
}

const LOADING_CARDS: ReactElement[] = [
  { name: styles.loadingNameFirst, spots: styles.loadingSpotsFirst },
  { name: styles.loadingNameSecond, spots: styles.loadingSpotsSecond },
  { name: styles.loadingNameThird, spots: styles.loadingSpotsThird },
].map((bars: { name: ViewStyle; spots: ViewStyle }, index: number): ReactElement => (
  <View key={index} style={styles.loadingCard}>
    <View style={styles.loadingHeader}>
      <View style={bars.name} />
      <View style={styles.loadingTime} />
    </View>
    <View style={bars.spots} />
  </View>
));

const LOADING_BODY: ReactElement = (
  <>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.cards}>
      {LOADING_CARDS}
    </View>
    <View style={styles.loadingButton}>
      <Text style={styles.loadingButtonText}>{RouteCompareLabel.LOADING_BUTTON}</Text>
    </View>
  </>
);

const NO_DATA_ICON: ReactElement = <Icon name={IconName.INFO} size={NOTE_ICON_SIZE} color={colors.noDataIcon} />;

const FAILED_ICON: ReactElement = (
  <View style={styles.failedIcon}>
    <Icon name={IconName.ROUTE} size={FAILED_ICON_SIZE} color={colors.primary} />
  </View>
);

function getRequestLabel(isLocating: boolean): string {
  if (isLocating) {
    return RouteCompareLabel.LOCATING;
  }
  return RouteCompareLabel.REQUEST_ORIGIN;
}

export function RouteCompareSheet({
  sheet, routeCards, previewRoute, loadOrigin, pickOrigin, openDestinationChange, findByMainRoad,
  pickPreviewType, startRoute
}: Props): ReactElement {
  switch (sheet.status) {
    case RouteSheetStatus.ORIGIN_NEEDED: {
      const requestLabel: string = getRequestLabel(sheet.isLocating);
      return (
        <>
          <View style={styles.textBlock}>
            <Text style={mapSheetStyles.title}>{RouteCompareLabel.ORIGIN_TITLE}</Text>
            <Text style={styles.description}>{RouteCompareLabel.ORIGIN_DESCRIPTION}</Text>
            {sheet.errorMessage !== "" ? <Text style={styles.errorText}>{sheet.errorMessage}</Text> : <></>}
          </View>
          <View style={styles.buttons}>
            <Button {...BASIC_BUTTON}
              label={requestLabel}
              onPress={(): void => void loadOrigin()}
              disabled={sheet.isLocating}
            />
            <Button
              {...BASIC_BUTTON}
              label={RouteCompareLabel.PICK_ORIGIN}
              kind={ButtonKind.TEXT}
              onPress={pickOrigin}
            />
          </View>
        </>
      );
    }
    case RouteSheetStatus.LOADING:
      return (
        <>
          <View accessibilityRole="progressbar" style={styles.loadingHead}>
            <FlyingOwl style={styles.owl} active />
            <View style={styles.loadingTexts}>
              <Text style={mapSheetStyles.title}>{RouteCompareLabel.LOADING_TITLE}</Text>
              <Text style={styles.loadingDescription}>{RouteCompareLabel.LOADING_DESCRIPTION}</Text>
            </View>
          </View>
          {LOADING_BODY}
        </>
      );
    case RouteSheetStatus.FAILED:
      return (
        <View style={styles.failed}>
          <View accessibilityRole="alert" style={styles.textBlock}>
            {FAILED_ICON}
            <Text style={mapSheetStyles.title}>{RouteCompareLabel.FAILED_TITLE}</Text>
            <Text style={styles.description}>{sheet.message}</Text>
          </View>
          <View style={styles.buttons}>
            <Button {...BASIC_BUTTON} label={RouteCompareLabel.SEARCH_AGAIN} onPress={openDestinationChange} />
            {sheet.canRetry ? (
              <Button {...BASIC_BUTTON}
                label={RouteCompareLabel.SEARCH_BY_MAIN_ROAD}
                kind={ButtonKind.SECONDARY}
                onPress={findByMainRoad}
              />
            ) : (
              <></>
            )}
          </View>
        </View>
      );
    case RouteSheetStatus.ROUTES: {
      const cards: ReactElement[] = [];
      for (const card of routeCards) {
        cards.push(
          <RouteOptionCard key={card.option.id} {...card} onPreview={() => pickPreviewType(card.option.type)} />,
        );
      }

      return (
        <>
          <Text style={mapSheetStyles.title}>{RouteCompareLabel.SHEET_TITLE}</Text>
          {sheet.noDataNote !== "" ? (
            <View accessibilityRole="text" style={styles.noDataNote}>
              {NO_DATA_ICON}
              <Text style={styles.noDataNoteText}>{sheet.noDataNote}</Text>
            </View>
          ) : (
            <></>
          )}
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel={RouteCompareLabel.ROUTE_GROUP}
            style={styles.cards}
          >
            {cards}
          </View>
          {previewRoute.hasRoute ? (
            <Button {...BASIC_BUTTON}
              label={getStartLabel(previewRoute.route.type)}
              onPress={(): void => void startRoute(previewRoute.route)}
            />
          ) : (
            <></>
          )}
        </>
      );
    }
    default: {
      const missed: never = sheet;
      return missed;
    }
  }
}
