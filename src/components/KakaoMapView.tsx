import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Constants from 'expo-constants';
import { WebView } from 'react-native-webview';
import { colors } from '../theme';

/**
 * Kakao 지도(웹) 컴포넌트 — 화면은 네이티브, 지도만 작은 WebView로 Kakao 지도를 그대로 렌더한다.
 * (사용자가 고른 전환 방식: Kakao 데이터·룩 유지, 마커·경로선 재구현 불요.)
 *
 * center/markers/path props 가 바뀌면 reload 없이 injectJavaScript 로 지도만 갱신한다.
 * Kakao 도메인 심사를 통과하도록 [baseUrl] 을 콘솔에 등록된 origin(extra.webAppUrl)으로 준다.
 * kakaoJsKey 가 없으면 지도 대신 안내를 띄운다(깨진 지도 방지).
 */

export interface LatLng {
  lat: number;
  lng: number;
}

export interface MapMarker extends LatLng {
  /** 마커 종류 — 이모지로 표기. start/end 는 출발·도착. */
  type?: 'cctv' | 'bell' | 'store' | 'police' | 'safehouse' | 'lamp' | 'start' | 'end' | 'me';
  label?: string;
}

interface KakaoMapViewProps {
  center: LatLng;
  /** 확대 수준(작을수록 확대). 기본 4. */
  level?: number;
  markers?: MapMarker[];
  /** 경로 폴리라인 좌표열. */
  path?: LatLng[];
  style?: StyleProp<ViewStyle>;
}

const extra = (Constants.expoConfig?.extra ?? {}) as { kakaoJsKey?: string; webAppUrl?: string };
const KAKAO_JS_KEY: string = extra.kakaoJsKey ?? '';
const BASE_URL: string = extra.webAppUrl ?? 'https://localhost:3619';

const MARKER_EMOJI: Record<NonNullable<MapMarker['type']>, string> = {
  cctv: '📹',
  bell: '🔔',
  store: '🏪',
  police: '🚓',
  safehouse: '🏠',
  lamp: '💡',
  start: '📍',
  end: '🏁',
  me: '🦉',
};

function buildHtml(jsKey: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <style>html,body,#map{margin:0;padding:0;width:100%;height:100%;background:${colors.bg};}</style>
</head>
<body>
  <div id="map"></div>
  <script src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=${jsKey}&autoload=false"></script>
  <script>
    var map = null;
    var overlays = [];
    var line = null;
    var EMOJI = ${JSON.stringify(MARKER_EMOJI)};

    function clear() {
      overlays.forEach(function (o) { o.setMap(null); });
      overlays = [];
      if (line) { line.setMap(null); line = null; }
    }

    function render(payload) {
      if (!map) { return; }
      clear();
      var c = payload.center;
      map.setCenter(new kakao.maps.LatLng(c.lat, c.lng));
      if (typeof payload.level === 'number') { map.setLevel(payload.level); }

      (payload.markers || []).forEach(function (m) {
        var emoji = EMOJI[m.type] || '📍';
        var el = '<div style="font-size:24px;line-height:1;">' + emoji + '</div>';
        var overlay = new kakao.maps.CustomOverlay({
          position: new kakao.maps.LatLng(m.lat, m.lng),
          content: el,
          yAnchor: 1,
        });
        overlay.setMap(map);
        overlays.push(overlay);
      });

      if (payload.path && payload.path.length > 1) {
        var pts = payload.path.map(function (p) { return new kakao.maps.LatLng(p.lat, p.lng); });
        line = new kakao.maps.Polyline({
          path: pts,
          strokeWeight: 6,
          strokeColor: '${colors.primary}',
          strokeOpacity: 0.9,
        });
        line.setMap(map);
      }
    }

    window.__update = function (payload) { render(payload); };

    kakao.maps.load(function () {
      var start = window.__INITIAL__ || { center: { lat: 37.5665, lng: 126.978 }, level: 4 };
      map = new kakao.maps.Map(document.getElementById('map'), {
        center: new kakao.maps.LatLng(start.center.lat, start.center.lng),
        level: start.level || 4,
      });
      render(start);
    });
  </script>
</body>
</html>`;
}

export function KakaoMapView({ center, level = 4, markers, path, style }: KakaoMapViewProps) {
  const webViewRef = useRef<WebView>(null);
  const html: string = useMemo(() => buildHtml(KAKAO_JS_KEY), []);
  const payload: string = useMemo(
    () => JSON.stringify({ center, level, markers: markers ?? [], path: path ?? [] }),
    [center, level, markers, path],
  );

  useEffect(() => {
    // 초기 렌더 이후 props 변경분을 지도에만 주입(전체 reload 없이).
    webViewRef.current?.injectJavaScript(`window.__update && window.__update(${payload}); true;`);
  }, [payload]);

  if (!KAKAO_JS_KEY) {
    return (
      <View style={[styles.fallback, style]}>
        <Text style={styles.fallbackText}>지도 키(kakaoJsKey)가 설정되지 않았습니다.</Text>
        <Text style={styles.fallbackHint}>app.json extra.kakaoJsKey에 Kakao JS 키를 넣어주세요.</Text>
      </View>
    );
  }

  return (
    <WebView
      ref={webViewRef}
      style={[styles.web, style]}
      originWhitelist={['*']}
      source={{ html, baseUrl: BASE_URL }}
      injectedJavaScriptBeforeContentLoaded={`window.__INITIAL__ = ${payload}; true;`}
      javaScriptEnabled
      scrollEnabled={false}
      androidLayerType="hardware"
    />
  );
}

const styles = StyleSheet.create({
  web: { flex: 1, backgroundColor: colors.bg },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.bgElevated,
    padding: 16,
  },
  fallbackText: { color: colors.text, fontSize: 14, fontWeight: '600', textAlign: 'center' },
  fallbackHint: { color: colors.textDim, fontSize: 12, textAlign: 'center' },
});
