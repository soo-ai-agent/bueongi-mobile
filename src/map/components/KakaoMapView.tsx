import type { ReactElement, ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType, StyleProp, ViewStyle } from "react-native";
import { WebView } from "react-native-webview";
import { WEB_APP_URL } from "../../common/lib/config";
import { MapControlLabel } from "../enums/map";
import { useKakaoMapView, type KakaoMapViewState } from "../hooks/useKakaoMapView";
import { styles } from "./KakaoMapView.styles";
import type { MapMarker } from "../../common/types/map";
import type { LatLng } from "../../common/types/types";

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
  fitPathBottomInset?: number;
  onMarkerCardHeightChange?: (height: number) => void;
  style: StyleProp<ViewStyle>;
}

const NO_PATH: LatLng[] = [];

function ignoreMarkerCardHeight(): void {}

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
  fitPathBottomInset = 0,
  onMarkerCardHeightChange = ignoreMarkerCardHeight,
  style,
}: Props): ReactElement {
  const map: KakaoMapViewState = useKakaoMapView({
    center, level, markers, path, isCurrentLocationMoving, shouldShowHeadingIndicator,
    currentLocationBubbleTitle, currentLocationBubbleText, deviceDirection, markerCardTopInset, fitPathBottomInset,
    onMarkerCardHeightChange
  });

  if (!map.hasKakaoJsKey) {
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
        ref={map.webViewRef}
        style={styles.web}
        originWhitelist={["*"]}
        source={{ html: map.html, baseUrl: WEB_APP_URL }}
        injectedJavaScriptBeforeContentLoaded={`window.__INITIAL__ = ${map.payload}; true;`}
        onMessage={map.handleWebViewMessage}
        onLoadEnd={map.handleWebViewLoadEnd}
        javaScriptEnabled
        scrollEnabled={false}
        androidLayerType="hardware"
      />
      {shouldShowLocationControls && (
        <View style={styles.controls(locationControlsBottomInset)}>
          <View style={styles.zoomGroup}>
            <Pressable
              onPress={map.zoomIn}
              accessibilityRole="button"
              accessibilityLabel={MapControlLabel.ZOOM_IN}
              style={({ pressed }: PressableStateCallbackType) => [
                styles.zoomButton,
                pressed && styles.controlButtonPressed,
              ]}
            >
              <Text style={styles.zoomText}>{MapControlLabel.ZOOM_IN_ICON}</Text>
            </Pressable>
            <View style={styles.zoomDivider} />
            <Pressable
              onPress={map.zoomOut}
              accessibilityRole="button"
              accessibilityLabel={MapControlLabel.ZOOM_OUT}
              style={({ pressed }: PressableStateCallbackType) => [
                styles.zoomButton,
                pressed && styles.controlButtonPressed,
              ]}
            >
              <Text style={styles.zoomText}>{MapControlLabel.ZOOM_OUT_ICON}</Text>
            </Pressable>
          </View>
          {map.hasCurrentLocation && (
            <>
              <MapControlButton label={MapControlLabel.MOVE_TO_CURRENT_LOCATION} onPress={map.moveToCurrentLocation}>
                <View style={styles.crosshairWrap}>
                  <View style={styles.crosshairRing}>
                    <View style={styles.crosshairDot} />
                  </View>
                  <View style={[styles.crosshairTick, styles.crosshairTickTop]} />
                  <View style={[styles.crosshairTick, styles.crosshairTickBottom]} />
                  <View style={[styles.crosshairTick, styles.crosshairTickLeft]} />
                  <View style={[styles.crosshairTick, styles.crosshairTickRight]} />
                </View>
              </MapControlButton>
              <MapControlButton
                label={MapControlLabel.ROTATE_TO_HEADING}
                onPress={map.toggleHeading}
                isActive={map.isHeadingEnabled}
              >
                <View style={styles.needleWrap(deviceDirection)}>
                  <View style={styles.needleNorth} />
                  <View style={styles.needleSouth} />
                </View>
              </MapControlButton>
            </>
          )}
        </View>
      )}
    </View>
  );
}

interface MapControlButtonProps {
  label: string;
  onPress: () => void;
  isActive?: boolean;
  children: ReactNode;
}

function MapControlButton({ label, onPress, isActive = false, children }: MapControlButtonProps): ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: isActive }}
      style={({ pressed }: PressableStateCallbackType) => [
        styles.controlButton,
        isActive && styles.controlButtonActive,
        pressed && styles.controlButtonPressed,
      ]}
    >
      {children}
    </Pressable>
  );
}
