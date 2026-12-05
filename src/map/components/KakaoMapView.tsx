import type { ReactElement, ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import type { PressableStateCallbackType, StyleProp, ViewStyle } from "react-native";
import { WebView } from "react-native-webview";
import { KAKAO_JS_KEY, WEB_APP_URL } from "../../common/lib/config";
import { useKakaoMapView, type KakaoMapViewState } from "../hooks/useKakaoMapView";
import { styles } from "./KakaoMapView.styles";
import type { MapMarker } from "../../common/types/map";
import type { LatLng } from "../../common/types/types";

interface Props {
  center: LatLng;
  level: number;
  markers: MapMarker[];
  path?: LatLng[];
  currentLocation?: LatLng;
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
  currentLocation,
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
    center, level, markers, path, currentLocation, isCurrentLocationMoving, shouldShowHeadingIndicator,
    currentLocationBubbleTitle, currentLocationBubbleText, deviceDirection, markerCardTopInset, fitPathBottomInset,
    onMarkerCardHeightChange
  });

  if (!KAKAO_JS_KEY) {
    return (
      <View style={[styles.fallback, style]}>
        <Text style={styles.fallbackText}>지도 키(kakaoJsKey)가 설정되지 않았습니다.</Text>
        <Text style={styles.fallbackHint}>
          .env 의 EXPO_PUBLIC_KAKAO_JS_KEY 에 Kakao JS 키를 넣어주세요.
        </Text>
      </View>
    );
  }

  const hasCurrentLocation: boolean = currentLocation !== undefined;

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
              accessibilityLabel="지도 확대"
              style={({ pressed }: PressableStateCallbackType) => [
                styles.zoomButton,
                pressed && styles.controlButtonPressed,
              ]}
            >
              <Text style={styles.zoomText}>＋</Text>
            </Pressable>
            <View style={styles.zoomDivider} />
            <Pressable
              onPress={map.zoomOut}
              accessibilityRole="button"
              accessibilityLabel="지도 축소"
              style={({ pressed }: PressableStateCallbackType) => [
                styles.zoomButton,
                pressed && styles.controlButtonPressed,
              ]}
            >
              <Text style={styles.zoomText}>－</Text>
            </Pressable>
          </View>
          {hasCurrentLocation && (
            <>
              <MapControlButton label="현재 위치로 이동" onPress={map.moveToCurrentLocation}>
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
                label="휴대폰 방향으로 지도 회전"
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
