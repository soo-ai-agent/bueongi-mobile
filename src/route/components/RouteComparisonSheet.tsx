import type { ReactElement } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import type { RouteType } from "../../common/enums/route";
import { colors } from "../../common/lib/theme";
import type { RouteOption } from "../../common/types/types";
import { RouteComparisonLabel, RouteSheetStatus } from "../enums/routeComparison";
import type { RouteCard, RouteSheet } from "../types/routeComparison";
import { RouteOptionCard } from "./RouteOptionCard";
import { RouteScoreNote } from "./RouteScoreNote";
import { ctaStyles } from "./RouteCta.styles";
import { styles } from "./RouteComparisonSheet.styles";

interface Props {
  sheet: RouteSheet;
  routeCards: RouteCard[];
  requestOrigin: () => Promise<void>;
  pickOrigin: () => void;
  reload: () => void;
  selectPreviewType: (routeType: RouteType) => void;
  selectRoute: (option: RouteOption) => Promise<void>;
}

export function RouteComparisonSheet({
  sheet, routeCards, requestOrigin, pickOrigin, reload, selectPreviewType, selectRoute
}: Props): ReactElement {
  switch (sheet.status) {
    case RouteSheetStatus.ORIGIN_NEEDED:
      return (
        <View style={styles.originCard}>
          <Text style={styles.originTitle}>{RouteComparisonLabel.ORIGIN_TITLE}</Text>
          <Text style={styles.originDesc}>{RouteComparisonLabel.ORIGIN_DESCRIPTION}</Text>
          {sheet.errorMessage !== "" && <Text style={styles.errorText}>{sheet.errorMessage}</Text>}
          <Pressable
            onPress={requestOrigin}
            disabled={sheet.isLocating}
            accessibilityRole="button"
            style={({ pressed }: PressableStateCallbackType) => [
              ctaStyles.cta,
              pressed && styles.pressed,
              sheet.isLocating && styles.ctaDisabled,
            ]}
          >
            {sheet.isLocating ? (
              <ActivityIndicator size="small" color={colors.primaryInk} />
            ) : (
              <Text style={ctaStyles.ctaText}>{RouteComparisonLabel.REQUEST_ORIGIN}</Text>
            )}
          </Pressable>
          <Pressable onPress={pickOrigin} accessibilityRole="button" style={styles.linkButton}>
            <Text style={styles.linkText}>{RouteComparisonLabel.PICK_ORIGIN}</Text>
          </Pressable>
        </View>
      );
    case RouteSheetStatus.LOADING:
      return (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={colors.blue} />
          <Text style={styles.loadingText}>{RouteComparisonLabel.LOADING}</Text>
        </View>
      );
    case RouteSheetStatus.FAILED:
      return (
        <View style={styles.errorBox}>
          <Text style={styles.errorBoxText}>{sheet.message}</Text>
          {sheet.canRetry && (
            <Pressable
              onPress={reload}
              accessibilityRole="button"
              style={({ pressed }: PressableStateCallbackType) => [styles.retryButton, pressed && styles.pressed]}
            >
              <Text style={styles.retryButtonText}>{RouteComparisonLabel.RETRY}</Text>
            </Pressable>
          )}
        </View>
      );
    case RouteSheetStatus.ROUTES: {
      const cards: ReactElement[] = [];
      for (const card of routeCards) {
        cards.push(
          <RouteOptionCard
            key={card.option.id}
            option={card.option}
            isActive={card.isActive}
            hasScore={card.hasScore}
            safetySpots={card.safetySpots}
            onPreview={() => selectPreviewType(card.option.type)}
            onOpenDetail={() => selectRoute(card.option)}
          />,
        );
      }
      return (
        <>
          <RouteScoreNote />
          {cards}
        </>
      );
    }
    default: {
      const unhandled: never = sheet;
      return unhandled;
    }
  }
}
