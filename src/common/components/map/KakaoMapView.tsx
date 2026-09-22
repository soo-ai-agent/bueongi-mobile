import type { ReactElement } from "react";
import { Pressable, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { WebView } from "react-native-webview";
import { KAKAO_JS_KEY, WEB_APP_URL } from "../../lib/config";
import { useKakaoMapView, type KakaoMapViewState } from "../../hooks/useKakaoMapView";
import { styles } from "./KakaoMapView.styles";
import type { MapMarker } from "../../types/map";
import type { LatLng } from "../../types/types";

interface Props {
  center: LatLng;
  level: number;
  markers: MapMarker[];
  path?: LatLng[]; // 경로가 없는 화면(홈)에는 그릴 선이 없음
  currentLocation?: LatLng; // 위치 권한이 없거나 첫 측위 전이면 없음
  currentLocationMoving?: boolean;
  showHeadingIndicator?: boolean;
  currentLocationBubbleTitle?: string;
  currentLocationBubbleText?: string;
  heading?: number; // 방향 센서를 안 읽는 화면에서는 없음
  showLocationControls?: boolean; // 지도 컨트롤을 얹지 않는 화면이 있음
  locationControlsBottomInset?: number; // 아래에 시트가 없는 화면은 안 넘김
  poiCardTopInset?: number;
  fitPathBottomInset?: number;
  // 팝업에 맞춰 배너를 밀 화면만 넘기므로 없을 수 있음
  onPoiCardHeightChange?: (height: number) => void;
  style: StyleProp<ViewStyle>;
}

const NO_PATH: LatLng[] = [];

export function KakaoMapView({
  center,
  level,
  markers,
  path = NO_PATH,
  currentLocation,
  currentLocationMoving = false,
  showHeadingIndicator = false,
  currentLocationBubbleTitle = "",
  currentLocationBubbleText = "",
  heading = 0,
  showLocationControls = false,
  locationControlsBottomInset = 0,
  poiCardTopInset = 0,
  fitPathBottomInset = 0,
  onPoiCardHeightChange,
  style,
}: Props): ReactElement {
  const map: KakaoMapViewState = useKakaoMapView({
    center, level, markers, path, currentLocation, currentLocationMoving,
    deviceHeadingDeg: heading, showHeadingIndicator, currentLocationBubbleTitle,
    currentLocationBubbleText, heading,
    poiCardTopInset, fitPathBottomInset, onPoiCardHeightChange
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

  const showLocationButtons: boolean = showLocationControls && Boolean(currentLocation);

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
      {showLocationControls && (
        <View
          style={[
            styles.controls,
            locationControlsBottomInset > 0
              ? { bottom: locationControlsBottomInset }
              : styles.controlsMiddle,
          ]}
        >
          <View style={styles.zoomGroup}>
            <Pressable
              onPress={map.zoomIn}
              accessibilityRole="button"
              accessibilityLabel="지도 확대"
              style={({ pressed }) => [styles.zoomButton, pressed && styles.controlButtonPressed]}
            >
              <Text style={styles.zoomText}>＋</Text>
            </Pressable>
            <View style={styles.zoomDivider} />
            <Pressable
              onPress={map.zoomOut}
              accessibilityRole="button"
              accessibilityLabel="지도 축소"
              style={({ pressed }) => [styles.zoomButton, pressed && styles.controlButtonPressed]}
            >
              <Text style={styles.zoomText}>－</Text>
            </Pressable>
          </View>
          {showLocationButtons && (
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
          )}
          {showLocationButtons && (
            <MapControlButton
              label="휴대폰 방향으로 지도 회전"
              onPress={map.toggleHeading}
              active={map.headingEnabled}
            >
              <View style={[styles.needleWrap, { transform: [{ rotate: `${heading}deg` }] }]}>
                <View style={styles.needleNorth} />
                <View style={styles.needleSouth} />
              </View>
            </MapControlButton>
          )}
        </View>
      )}
    </View>
  );
}

interface MapControlButtonProps {
  label: string;
  onPress: () => void;
  active?: boolean; // 켜짐·꺼짐이 없는 버튼(현재 위치로 이동)에는 없음
  children: ReactElement;
}

function MapControlButton({
  label,
  onPress,
  active = false,
  children,
}: MapControlButtonProps): ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      style={function pressedStyle({ pressed }: { pressed: boolean }) {
        return [
          styles.controlButton,
          active && styles.controlButtonActive,
          pressed && styles.controlButtonPressed,
        ];
      }}
    >
      {children}
    </Pressable>
  );
}
