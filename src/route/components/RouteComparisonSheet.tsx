import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { Button } from "../../common/components/Button";
import { Icon } from "../../common/components/Icon";
import { OwlSprite } from "../../common/components/OwlSprite";
import { ButtonVariant } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import type { RouteType } from "../../common/enums/route";
import { colors } from "../../common/lib/theme";
import type { RouteOption } from "../../common/types/types";
import { openDetailLabelOf, RouteComparisonLabel, RouteSheetStatus } from "../enums/routeComparison";
import type { PreviewRoute, RouteCard, RouteSheet } from "../types/routeComparison";
import { mapSheetStyles } from "./MapChrome.styles";
import { RouteOptionCard } from "./RouteOptionCard";
import { RouteScoreNote } from "./RouteScoreNote";
import { FAILED_ICON_SIZE, styles } from "./RouteComparisonSheet.styles";

interface Props {
  sheet: RouteSheet;
  routeCards: RouteCard[];
  previewRoute: PreviewRoute;
  requestOrigin: () => Promise<void>;
  pickOrigin: () => void;
  changeDestination: () => void;
  reload: () => void;
  selectPreviewType: (routeType: RouteType) => void;
  selectRoute: (option: RouteOption) => Promise<void>;
}

const SKELETON_CARD: ReactElement = (
  <View style={styles.skeletonCard}>
    <View style={styles.skeletonHeader}>
      <View style={styles.skeletonName} />
      <View style={styles.skeletonTime} />
    </View>
    <View style={styles.skeletonSpots} />
  </View>
);

const LOADING_BODY: ReactElement = (
  <>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.cards}>
      {SKELETON_CARD}
      {SKELETON_CARD}
      {SKELETON_CARD}
    </View>
    <View style={styles.loadingCta}>
      <Text style={styles.loadingCtaText}>{RouteComparisonLabel.LOADING_CTA}</Text>
    </View>
  </>
);

const FAILED_ICON: ReactElement = (
  <View style={styles.failedIcon}>
    <Icon name={IconName.WALK} size={FAILED_ICON_SIZE} color={colors.primary} />
  </View>
);

export function RouteComparisonSheet({
  sheet, routeCards, previewRoute, requestOrigin, pickOrigin, changeDestination, reload, selectPreviewType,
  selectRoute
}: Props): ReactElement {
  switch (sheet.status) {
    case RouteSheetStatus.ORIGIN_NEEDED:
      return (
        <>
          <View style={styles.textBlock}>
            <Text style={mapSheetStyles.title}>{RouteComparisonLabel.ORIGIN_TITLE}</Text>
            <Text style={styles.description}>{RouteComparisonLabel.ORIGIN_DESCRIPTION}</Text>
            {sheet.errorMessage === "" ? null : <Text style={styles.errorText}>{sheet.errorMessage}</Text>}
          </View>
          <View style={styles.buttons}>
            <Button
              label={sheet.isLocating ? RouteComparisonLabel.LOCATING : RouteComparisonLabel.REQUEST_ORIGIN}
              onPress={(): void => void requestOrigin()}
              disabled={sheet.isLocating}
            />
            <Button label={RouteComparisonLabel.PICK_ORIGIN} variant={ButtonVariant.TEXT} onPress={pickOrigin} />
          </View>
        </>
      );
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
    case RouteSheetStatus.FAILED:
      return (
        <>
          <View accessibilityRole="alert" style={styles.textBlock}>
            {FAILED_ICON}
            <Text style={mapSheetStyles.title}>{RouteComparisonLabel.FAILED_TITLE}</Text>
            <Text style={styles.description}>{sheet.message}</Text>
          </View>
          <View style={styles.buttons}>
            <Button label={RouteComparisonLabel.SEARCH_AGAIN} onPress={changeDestination} />
            {sheet.canRetry ? (
              <Button label={RouteComparisonLabel.RETRY} variant={ButtonVariant.SECONDARY} onPress={reload} />
            ) : null}
          </View>
        </>
      );
    case RouteSheetStatus.ROUTES: {
      const cards: ReactElement[] = [];
      for (const card of routeCards) {
        cards.push(
          <RouteOptionCard
            key={card.option.id}
            option={card.option}
            isActive={card.isActive}
            isRecommended={card.isRecommended}
            hasScore={card.hasScore}
            safetySpots={card.safetySpots}
            onPreview={() => selectPreviewType(card.option.type)}
          />,
        );
      }
      return (
        <>
          <Text style={mapSheetStyles.title}>{RouteComparisonLabel.SHEET_TITLE}</Text>
          <RouteScoreNote />
          <View accessibilityRole="radiogroup" style={styles.cards}>{cards}</View>
          {previewRoute.hasRoute ? (
            <Button
              label={openDetailLabelOf(previewRoute.route.name)}
              onPress={(): void => void selectRoute(previewRoute.route)}
            />
          ) : null}
        </>
      );
    }
    default: {
      const unhandled: never = sheet;
      return unhandled;
    }
  }
}
