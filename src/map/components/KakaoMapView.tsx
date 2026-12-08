import { useRef } from "react";
import type { ReactElement, ReactNode, RefObject } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType, StyleProp, ViewStyle } from "react-native";
import { WebView } from "react-native-webview";
import type { WebViewMessageEvent } from "react-native-webview";
import { WEB_APP_URL } from "../../common/lib/config";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { MapControlLabel, NO_MARKER_FOCUS } from "../enums/map";
import { useMapCommands, type MapCommands } from "../hooks/useMapCommands";
import { useMapMessages } from "../hooks/useMapMessages";
import { useMapRenderSync, type MapRenderSync } from "../hooks/useMapRenderSync";
import { useMapRotation, type MapRotation } from "../hooks/useMapRotation";
import { CONTROL_ICON_SIZE, styles } from "./KakaoMapView.styles";
import type { MapAlternativeRoute, MapCenterPick, MapFocusTarget, MapRoutePlace } from "../types/map";
import type { MapMarker } from "../../common/types/map";
import type { LatLng } from "../../common/types/types";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors } from "../../common/lib/theme";

interface Props {
  center: LatLng;
  level: number;
  markers: MapMarker[];
  path?: LatLng[];
  isCurrentLocationMoving?: boolean;
  shouldShowHeadingIndicator?: boolean;
  currentLocationBubbleTitle?: string;
  currentLocationBubbleText?: string;
  deviceDirection?: number;
  shouldShowLocationControls?: boolean;
  locationControlsBottomInset?: number;
  markerCardTopInset?: number;
  markerCardBottomInset?: number;
  isMarkerCardDocked?: boolean;
  fitPathBottomInset?: number;
  onMarkerCardHeightChange?: (height: number) => void;
  onRouteToMarker?: (place: MapRoutePlace) => void;
  alternativeRoutes?: MapAlternativeRoute[];
  selectedRouteLabel?: string;
  isCenterPickEnabled?: boolean;
  onCenterPick?: (center: MapCenterPick) => void;
  isPositionAddressEnabled?: boolean;
  onPositionAddress?: (address: string) => void;
  focusedMarkerType?: MapFocusTarget;
  style: StyleProp<ViewStyle>;
}

const NO_PATH: LatLng[] = [];
const NO_ALTERNATIVE_ROUTES: MapAlternativeRoute[] = [];
const ZOOM_IN_ICON: ReactElement = <Icon name={IconName.ADD} size={CONTROL_ICON_SIZE} color={colors.text} />;
const ZOOM_OUT_ICON: ReactElement = <Icon name={IconName.REMOVE} size={CONTROL_ICON_SIZE} color={colors.text} />;
const LOCATE_ICON: ReactElement = (
  <Icon name={IconName.CURRENT_LOCATION} size={CONTROL_ICON_SIZE} color={colors.text} />
);

function ignoreMarkerCardHeight(): void {}

function ignoreRouteToMarker(): void {}

function ignoreCenterPick(): void {}

function ignorePositionAddress(): void {}

export function KakaoMapView({
  center,
  level,
  markers,
  path = NO_PATH,
  isCurrentLocationMoving = false,
  shouldShowHeadingIndicator = false,
  currentLocationBubbleTitle = "",
  currentLocationBubbleText = "",
  deviceDirection = 0,
  shouldShowLocationControls = false,
  locationControlsBottomInset = 0,
  markerCardTopInset = 0,
  markerCardBottomInset = 0,
  isMarkerCardDocked = false,
  fitPathBottomInset = 0,
  onMarkerCardHeightChange = ignoreMarkerCardHeight,
  onRouteToMarker = ignoreRouteToMarker,
  alternativeRoutes = NO_ALTERNATIVE_ROUTES,
  selectedRouteLabel = "",
  isCenterPickEnabled = false,
  onCenterPick = ignoreCenterPick,
  isPositionAddressEnabled = false,
  onPositionAddress = ignorePositionAddress,
  focusedMarkerType = NO_MARKER_FOCUS,
  style,
}: Props): ReactElement {
  const webViewRef: RefObject<WebView | null> = useRef<WebView>(null);
  const { isKeyMissing, html, payload, handleWebViewLoadEnd }: MapRenderSync = useMapRenderSync(webViewRef, {
    center,
    level,
    markers,
    path,
    isCurrentLocationMoving,
    shouldShowHeadingIndicator,
    currentLocationBubbleTitle,
    currentLocationBubbleText,
    markerCardTopInset,
    markerCardBottomInset,
    isMarkerCardDocked,
    fitPathBottomInset,
    alternativeRoutes,
    selectedRouteLabel,
    isCenterPickEnabled,
    isPositionAddressEnabled,
    focusedMarkerType,
  });
  const { isHeadingEnabled, toggleHeading }: MapRotation = useMapRotation(webViewRef, deviceDirection);
  const { zoomIn, zoomOut, moveToCurrentLocation, canMoveToCurrentLocation }: MapCommands =
    useMapCommands(webViewRef, markers);
  const handleWebViewMessage: (event: WebViewMessageEvent) => void =
    useMapMessages({ onMarkerCardHeightChange, onRouteToMarker, onCenterPick, onPositionAddress });

  if (isKeyMissing) {
    return (
      <View style={[styles.fallback, style]}>
        <Text style={styles.fallbackText}>{MapControlLabel.KEY_MISSING}</Text>
        <Text style={styles.fallbackHint}>{MapControlLabel.KEY_MISSING_HINT}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <WebView
        ref={webViewRef}
        style={styles.web}
        originWhitelist={["*"]}
        source={{ html: html, baseUrl: WEB_APP_URL }}
        injectedJavaScriptBeforeContentLoaded={`window.__INITIAL__ = ${payload}; true;`}
        onMessage={handleWebViewMessage}
        onLoadEnd={handleWebViewLoadEnd}
        javaScriptEnabled
        scrollEnabled={false}
        androidLayerType="hardware"
      />
      {shouldShowLocationControls ? (
        <View style={styles.controls(locationControlsBottomInset)}>
          <View style={styles.zoomGroup}>
            <Pressable
              onPress={zoomIn}
              accessibilityRole="button"
              accessibilityLabel={MapControlLabel.ZOOM_IN}
              style={({ pressed }: PressableStateCallbackType) => [
                styles.zoomButton,
                getStyleWhen(pressed, styles.controlButtonPressed),
              ]}
            >
              {ZOOM_IN_ICON}
            </Pressable>
            <View style={styles.zoomDivider} />
            <Pressable
              onPress={zoomOut}
              accessibilityRole="button"
              accessibilityLabel={MapControlLabel.ZOOM_OUT}
              style={({ pressed }: PressableStateCallbackType) => [
                styles.zoomButton,
                getStyleWhen(pressed, styles.controlButtonPressed),
              ]}
            >
              {ZOOM_OUT_ICON}
            </Pressable>
          </View>
          {canMoveToCurrentLocation ? (
            <>
              <MapControlButton
                label={MapControlLabel.MOVE_TO_CURRENT_LOCATION}
                onPress={moveToCurrentLocation}
                isActive={false}
              >
                {LOCATE_ICON}
              </MapControlButton>
              <MapControlButton
                label={MapControlLabel.ROTATE_TO_HEADING}
                onPress={toggleHeading}
                isActive={isHeadingEnabled}
              >
                <View style={styles.needleWrap(deviceDirection)}>
                  <View style={styles.needleNorth} />
                  <View style={styles.needleSouth} />
                </View>
              </MapControlButton>
            </>
          ) : (
            <></>
          )}
        </View>
      ) : (
        <></>
      )}
    </View>
  );
}

interface MapControlButtonProps {
  label: string;
  onPress: () => void;
  isActive: boolean;
  children: ReactNode;
}

function MapControlButton({ label, onPress, isActive, children }: MapControlButtonProps): ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: isActive }}
      style={({ pressed }: PressableStateCallbackType) => [
        styles.controlButton,
        getStyleWhen(isActive, styles.controlButtonActive),
        getStyleWhen(pressed, styles.controlButtonPressed),
      ]}
    >
      {children}
    </Pressable>
  );
}
