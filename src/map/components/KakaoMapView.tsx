import { useRef } from "react";
import type { ReactElement, ReactNode, RefObject } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { WebView } from "react-native-webview";
import type { WebViewMessageEvent } from "react-native-webview";
import { WEB_APP_URL } from "../../common/lib/config";
import { MapControlLabel } from "../enums/map";
import { useMapCommands, type MapCommands } from "../hooks/useMapCommands";
import { useMapMessages } from "../hooks/useMapMessages";
import { useMapRenderSync, type MapRenderSync } from "../hooks/useMapRenderSync";
import { useMarkerCard, type MarkerCard } from "../hooks/useMarkerCard";
import { useMapRotation, type MapRotation } from "../hooks/useMapRotation";
import { CONTROL_ICON_SIZE, getContainerStyle, getControlButtonStyle, getControlsStyle, getNeedleWrapStyle, getNoKeyStyle, styles } from "./KakaoMapView.styles";
import type { MapOptions } from "../types/map";
import type { MapMarker } from "../../common/types/map";
import type { LatLng } from "../../common/types/types";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import { colors, PRESSED_OPACITY } from "../../common/lib/theme";

interface Props extends MapOptions {
  center: LatLng;
  level: number;
  markers: MapMarker[];
  style: StyleProp<ViewStyle>;
}

export function KakaoMapView({
  center,
  level,
  markers,
  path,
  isCurrentLocationMoving,
  shouldShowDirection,
  currentLocationBubbleTitle,
  currentLocationBubbleText,
  deviceDirection,
  shouldShowLocationControls,
  locationControlsBottomInset,
  markerCardTopInset,
  markerCardBottomInset,
  isMarkerCardAtBottom,
  fitPathBottomInset,
  onMarkerCardHeightChange,
  onRouteToMarker,
  otherRoutes,
  pickedRouteLabel,
  isCenterPickEnabled,
  onCenterPick,
  isPositionAddressEnabled,
  onPositionAddress,
  style,
}: Props): ReactElement {
  const webViewRef: RefObject<WebView | null> = useRef<WebView>(null);
  const { isKeyMissing, html, renderJson, sendAfterLoad }: MapRenderSync = useMapRenderSync(webViewRef, {
    center,
    level,
    markers,
    path,
    isCurrentLocationMoving,
    shouldShowDirection,
    currentLocationBubbleTitle,
    currentLocationBubbleText,
    markerCardTopInset,
    markerCardBottomInset,
    isMarkerCardAtBottom,
    fitPathBottomInset,
    otherRoutes,
    pickedRouteLabel,
    isCenterPickEnabled,
    isPositionAddressEnabled,
  });
  const { isRotationOn, switchRotation }: MapRotation = useMapRotation(webViewRef, deviceDirection);
  const { zoomIn, zoomOut, moveToCurrentLocation, canMoveToCurrentLocation }: MapCommands =
    useMapCommands(webViewRef, markers);
  const markerCard: MarkerCard = useMarkerCard();
  const saveMarkerCardHeight = (height: number): void => {
    markerCard.saveHeight(height);
    onMarkerCardHeightChange(height);
  };
  const handleWebViewMessage: (event: WebViewMessageEvent) => void = useMapMessages({
    onMarkerCardHeightChange: saveMarkerCardHeight, onRouteToMarker, onCenterPick, onPositionAddress
  });
  const areControlsVisible: boolean = shouldShowLocationControls && !markerCard.isOpen;

  if (isKeyMissing) {
    return (
      <View style={getNoKeyStyle(style)}>
        <Text style={styles.noKeyText}>{MapControlLabel.KEY_MISSING}</Text>
        <Text style={styles.noKeyHint}>{MapControlLabel.KEY_MISSING_HINT}</Text>
      </View>
    );
  }

  return (
    <View style={getContainerStyle(style)}>
      <WebView
        ref={webViewRef}
        style={styles.web}
        originWhitelist={["*"]}
        source={{ html: html, baseUrl: WEB_APP_URL }}
        injectedJavaScriptBeforeContentLoaded={`window.__INITIAL__ = ${renderJson}; true;`}
        onMessage={handleWebViewMessage}
        onLoadEnd={sendAfterLoad}
        javaScriptEnabled
        scrollEnabled={false}
        androidLayerType="hardware"
      />
      {areControlsVisible ? (
        <View style={getControlsStyle(locationControlsBottomInset)}>
          <View style={styles.zoomGroup}>
            <TouchableOpacity
              onPress={zoomIn}
              accessibilityRole="button"
              accessibilityLabel={MapControlLabel.ZOOM_IN}
              activeOpacity={PRESSED_OPACITY}
              style={styles.zoomButton}
            >
              <Icon name={IconName.ADD} size={CONTROL_ICON_SIZE} color={colors.text} />
            </TouchableOpacity>
            <View style={styles.zoomDivider} />
            <TouchableOpacity
              onPress={zoomOut}
              accessibilityRole="button"
              accessibilityLabel={MapControlLabel.ZOOM_OUT}
              activeOpacity={PRESSED_OPACITY}
              style={styles.zoomButton}
            >
              <Icon name={IconName.REMOVE} size={CONTROL_ICON_SIZE} color={colors.text} />
            </TouchableOpacity>
          </View>
          {canMoveToCurrentLocation ? (
            <>
              <MapControlButton
                label={MapControlLabel.MOVE_TO_CURRENT_LOCATION}
                onPress={moveToCurrentLocation}
                isActive={false}
              >
                <Icon name={IconName.CURRENT_LOCATION} size={CONTROL_ICON_SIZE} color={colors.text} />
              </MapControlButton>
              <MapControlButton
                label={MapControlLabel.ROTATE_TO_PHONE}
                onPress={switchRotation}
                isActive={isRotationOn}
              >
                <View style={getNeedleWrapStyle(deviceDirection)}>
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
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: isActive }}
      activeOpacity={PRESSED_OPACITY}
      style={getControlButtonStyle(isActive)}
    >
      {children}
    </TouchableOpacity>
  );
}
