import type { ReactElement } from "react";
import { colors, spacing } from "../../common/lib/theme";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import type { PressableStateCallbackType } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { KakaoMapView } from "../../map/components/KakaoMapView";
import { MapBackButton } from "../components/MapBackButton";
import { MissingDestination } from "../components/MissingDestination";
import { RouteOptionCard } from "../components/RouteOptionCard";
import { styles } from "./RouteComparisonScreen.styles";
import { useRouteComparison } from "../hooks/useRouteComparison";
import type { RouteComparison } from "../hooks/useRouteComparison";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { ROUTE_COMPARISON_MAP_LEVEL, RouteComparisonLabel, RouteSheetStatus } from "../enums/routeComparison";
import { RouteScoreNote } from "../components/RouteScoreNote";

type Props = NativeStackScreenProps<RootStackParamList, "RouteComparison">;

export function RouteComparisonScreen({ navigation, route }: Props): ReactElement {
  const {
    insets, markerCard, destination, endpoints, sheet, requestOrigin, routeCards, reload, selectPreviewType,
    previewPath, mapCenter, sheetHeight, measureSheet, mapMarkers, selectRoute, searchDestination,
    changeDestination, pickOrigin
  }: RouteComparison = useRouteComparison(
    route.params,
    (selected) => navigation.navigate("RouteDetail", selected),
    (params) => navigation.navigate("PlaceSearch", params),
  );

  if (!destination.isSelected) {
    return (
      <MissingDestination
        action={
          <Pressable
            onPress={searchDestination}
            accessibilityRole="button"
            style={({ pressed }: PressableStateCallbackType) => [styles.cta, pressed && styles.pressed]}
          >
            <Text style={styles.ctaText}>{RouteComparisonLabel.SEARCH_DESTINATION}</Text>
          </Pressable>
        }
      />
    );
  }

  const renderSheet = (): ReactElement => {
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
                styles.cta,
                pressed && styles.pressed,
                sheet.isLocating && styles.ctaDisabled,
              ]}
            >
              {sheet.isLocating ? (
                <ActivityIndicator size="small" color={colors.primaryInk} />
              ) : (
                <Text style={styles.ctaText}>{RouteComparisonLabel.REQUEST_ORIGIN}</Text>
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
            <Pressable
              onPress={reload}
              accessibilityRole="button"
              style={({ pressed }: PressableStateCallbackType) => [styles.retryButton, pressed && styles.pressed]}
            >
              <Text style={styles.retryButtonText}>{RouteComparisonLabel.RETRY}</Text>
            </Pressable>
          </View>
        );
      case RouteSheetStatus.ROUTES:
        return (
          <>
            <RouteScoreNote />
            {routeCards.map((card) => (
              <RouteOptionCard
                key={card.option.id}
                option={card.option}
                isActive={card.isActive}
                hasScore={card.hasScore}
                safetySpots={card.safetySpots}
                onPreview={() => selectPreviewType(card.option.type)}
                onOpenDetail={() => selectRoute(card.option)}
              />
            ))}
          </>
        );
      default: {
        const unhandled: never = sheet;
        return unhandled;
      }
    }
  };

  return (
    <View style={styles.root}>
      <KakaoMapView
        center={mapCenter}
        level={ROUTE_COMPARISON_MAP_LEVEL}
        markers={mapMarkers}
        path={previewPath}
        markerCardTopInset={insets.top + spacing(3)}
        onMarkerCardHeightChange={markerCard.changeHeight}
        fitPathBottomInset={sheetHeight}
        style={styles.map}
      />
      <SafeAreaView pointerEvents="box-none" style={styles.headerSafe} edges={["top"]}>
        {!markerCard.isOpen && (
          <View style={styles.header}>
            <MapBackButton onPress={navigation.goBack} />
            <Pressable onPress={changeDestination} accessibilityRole="button" style={styles.endpointPill}>
              <Text style={styles.endpointText} numberOfLines={1}>{endpoints}</Text>
              <Text style={styles.endpointEdit}>{RouteComparisonLabel.CHANGE}</Text>
            </Pressable>
          </View>
        )}
      </SafeAreaView>
      <View pointerEvents="box-none" style={styles.sheetSafe}>
        <View
          style={[styles.sheet, { paddingBottom: spacing(4) + insets.bottom }]}
          onLayout={measureSheet}
        >
          <View style={styles.handle} />
          <ScrollView contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
            {renderSheet()}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}
