import { useEffect, useMemo, useRef, useState } from "react";
import { colors } from "../../lib/theme";
import {
  Pressable,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import { KAKAO_JS_KEY, WEB_APP_URL } from "../../lib/config";
import { styles } from "./KakaoMapView.styles";
import { MapMarkerType } from "../../enums/map";
import { MapWebViewMessageType } from "../../enums/map";
export interface LatLng {
  lat: number;
  lng: number;
}

/**
 * 지도 위 상단 컨트롤(뒤로가기 등) 아래에서 시설 팝업이 시작하도록 하는 오프셋.
 * 헤더 paddingTop 12 + 버튼 44 + 여백 8 — 팝업을 쓰는 화면(길안내·상세·비교)의 헤더 구성이 같아 공유한다.
 * 사용처는 safe area 상단을 더해 `poiCardTopInset={insets.top + MAP_TOP_CONTROLS_HEIGHT}` 로 넘긴다.
 */
export const MAP_TOP_CONTROLS_HEIGHT: number = 64;


/** WebView → RN 통지 메시지. 시설 팝업이 열리고 닫힐 때 실측 높이를 알린다(닫힘 = 0). */
interface MapWebViewMessage {
  type: MapWebViewMessageType;
  height: number;
}

/** 부가 정보는 안심시설 종류마다 있고 없다 — 카메라 대수는 CCTV, 전화는 지구대에만.
 * 출발·도착 마커는 이 정보가 전부 없다. */
export interface MapMarker extends LatLng {
  type?: MapMarkerType;
  label?: string;
  name?: string;
  purpose?: string;
  cameraCount?: number;
  address?: string;
  phone?: string;
}

interface KakaoMapViewProps {
  center: LatLng;
  // 화면마다 쓰는 것이 달라 필요한 것만 넘긴다 — 생략하면 기본 배율에 마커·경로·현위치 없이 그린다.
  level?: number;
  markers?: MapMarker[];
  path?: LatLng[];
  currentLocation?: LatLng;
  heading?: number;
  showLocationControls?: boolean;
  locationControlsBottomInset?: number;
  /**
   * 시설 팝업 카드의 상단 시작 위치(px, WebView = 화면 최상단 기준).
   * 지도 위에 RN 상단 컨트롤을 얹는 화면은 이 값을 컨트롤 아래로 넘겨야 팝업이 뚫고 겹치지 않는다.
   */
  poiCardTopInset?: number;
  /** 시설 팝업이 열리고 닫힐 때 실측 높이를 받는다(닫힘 = 0) — 상단 배너를 팝업 아래로 밀 때 쓴다. */
  onPoiCardHeightChange?: (height: number) => void;
  style?: StyleProp<ViewStyle>;
}

const BASE_URL = WEB_APP_URL;

const MARKER_BORDER: Record<NonNullable<MapMarker["type"]>, string> = {
  cctv: "#34d399",
  bell: "#f87171",
  store: "#60a5fa",
  police: "#3b82f6",
  safehouse: "#a78bfa",
  lamp: "#fbbf24",
  pedestrian_signal: "#22d3ee",
  start: "#475569",
  end: "#3b82f6",
  me: "#34d399",
};

const MARKER_GLYPH: Partial<Record<NonNullable<MapMarker["type"]>, string>> = {
  cctv: '<path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  safehouse:
    '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  store:
    '<path d="m2 7 1.5-3h17L22 7"/><path d="M4 7v13a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7"/><path d="M2 7h20"/>',
  police:
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  lamp: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  pedestrian_signal:
    '<rect x="7" y="2" width="10" height="16" rx="3"/><circle cx="12" cy="7" r="1.6"/><circle cx="12" cy="13" r="1.6"/><path d="M10 22h4"/>',
};

const MARKER_LABEL: Partial<Record<NonNullable<MapMarker["type"]>, string>> = {
  cctv: "CCTV",
  bell: "안전 비상벨",
  store: "편의점",
  police: "지구대·파출소",
  safehouse: "여성안심지킴이집",
  lamp: "가로등·조명",
  pedestrian_signal: "보행 신호등",
};

const MARKER_HINT: Partial<Record<NonNullable<MapMarker["type"]>, string>> = {
  cctv: "방범용 CCTV로 사각지대를 줄여 줘요.",
  bell: "누르면 인근 관제센터·경찰로 바로 연결돼요.",
  store: "야간에도 도움을 청할 수 있는 거점이에요.",
  police: "긴급할 때 가장 가까운 도움처예요.",
  safehouse: "지정된 거점이며 방문 전 운영 여부를 확인해 주세요.",
  lamp: "어두운 길을 밝혀 줘 야간 시야를 넓혀 줘요.",
  pedestrian_signal: "신호가 있는 횡단보도예요. 무단횡단 없이 건널 수 있어요.",
};

function buildHtml(jsKey: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <style>
    html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:${colors.bg};font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}
    #map{position:absolute;inset:-20%;width:140%;height:140%;background:${colors.bg};transform-origin:center;}
    #poi-card{display:none;position:absolute;z-index:100;top:12px;left:12px;right:12px;padding:14px 16px;background:rgba(30,41,59,.97);border:1px solid #475569;border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.35);color:#f8fafc;}
    #poi-card.visible{display:flex;gap:12px;align-items:flex-start;}
    #poi-dot{width:12px;height:12px;border-radius:9999px;margin-top:5px;flex:none;}
    #poi-content{min-width:0;flex:1;}
    #poi-label{font-size:11px;font-weight:800;letter-spacing:.03em;}
    #poi-name{font-size:15px;font-weight:800;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
    #poi-address,#poi-hint{font-size:11px;line-height:1.45;color:#cbd5e1;margin-top:5px;}
    #poi-meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px;}
    .poi-chip{font-size:11px;font-weight:700;border-radius:6px;padding:3px 6px;background:rgba(71,85,105,.8);}
    #poi-phone{display:none;width:max-content;margin-top:8px;padding:5px 9px;border-radius:8px;background:rgba(59,130,246,.15);border:1px solid rgba(59,130,246,.35);color:#93c5fd;font-size:12px;font-weight:800;text-decoration:none;}
    #poi-close{width:28px;height:28px;border:0;border-radius:9999px;background:transparent;color:#94a3b8;font-size:20px;line-height:24px;}
    @keyframes marker-ping{75%,100%{transform:scale(1.8);opacity:0;}}
  </style>
</head>
<body>
  <div id="map"></div>
  <div id="poi-card">
    <span id="poi-dot"></span>
    <div id="poi-content">
      <div id="poi-label"></div>
      <div id="poi-name"></div>
      <div id="poi-address"></div>
      <div id="poi-meta"></div>
      <div id="poi-hint"></div>
      <a id="poi-phone"></a>
    </div>
    <button id="poi-close" type="button" aria-label="정보 닫기">×</button>
  </div>
  <script src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=${jsKey}&autoload=false"></script>
  <script>
    var map = null;
    var overlays = [];
    var line = null;
    var selectedMarkerKey = null;
    // 지도 준비 전에 도착한 최신 payload — SDK 로드보다 경로 응답이 빠른 레이스에서 갱신이 유실되지 않게 보관한다.
    var pendingPayload = null;
    var BORDER = ${JSON.stringify(MARKER_BORDER)};
    var GLYPH = ${JSON.stringify(MARKER_GLYPH)};
    var LABEL = ${JSON.stringify(MARKER_LABEL)};
    var HINT = ${JSON.stringify(MARKER_HINT)};

    function markerKey(marker) {
      return [marker.type, marker.lat, marker.lng].join(':');
    }

    function isSafetySpot(marker) {
      return marker.type !== 'start' && marker.type !== 'end' && marker.type !== 'me';
    }

    function markerHtml(type) {
      if (type === 'me') {
        return '<div style="position:relative;width:44px;height:44px;transform:translate(-50%,-50%)"><div style="position:absolute;left:2px;top:2px;width:40px;height:40px;background:#34d399;border-radius:9999px;opacity:.25;animation:marker-ping 1.5s infinite"></div><div style="position:absolute;left:6px;top:6px;width:32px;height:32px;display:flex;align-items:center;justify-content:center;background:#0f172a;border:2px solid #34d399;border-radius:9999px;box-shadow:0 2px 6px rgba(0,0,0,.5);font-size:18px">🦉</div></div>';
      }
      var color = BORDER[type] || '#475569';
      var glyph = GLYPH[type];
      if (!glyph) {
        var fill = type === 'end' ? '#3b82f6' : '#e2e8f0';
        return '<div style="width:18px;height:18px;border-radius:9999px;background:' + fill + ';border:3px solid ' + color + ';box-shadow:0 1px 4px rgba(0,0,0,.4);transform:translate(-50%,-50%)"></div>';
      }
      return '<div style="display:flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:9999px;background:#475569;border:2px solid ' + color + ';box-shadow:0 1px 4px rgba(0,0,0,.4);transform:translate(-50%,-50%)"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + glyph + '</svg></div>';
    }

    // 닫힘 = 0 — RN 은 이 값으로 상단 배너를 팝업 아래로 비켜 세운다(경계 계약).
    function notifyPoiCardHeight() {
      if (!window.ReactNativeWebView) { return; }
      var card = document.getElementById('poi-card');
      var height = card.classList.contains('visible') ? card.offsetHeight : 0;
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: '${MapWebViewMessageType.POI_CARD_HEIGHT}', height: height }));
    }

    function hidePopup() {
      selectedMarkerKey = null;
      document.getElementById('poi-card').classList.remove('visible');
      notifyPoiCardHeight();
    }

    function showPopup(marker) {
      selectedMarkerKey = markerKey(marker);
      var color = BORDER[marker.type] || '#94a3b8';
      document.getElementById('poi-dot').style.backgroundColor = color;
      var label = document.getElementById('poi-label');
      label.textContent = LABEL[marker.type] || marker.type;
      label.style.color = color;
      document.getElementById('poi-name').textContent = (marker.name || marker.label || '').trim() || '관리기관 정보 없음';
      var address = document.getElementById('poi-address');
      address.textContent = marker.address || '';
      address.style.display = marker.address ? 'block' : 'none';
      var meta = document.getElementById('poi-meta');
      meta.replaceChildren();
      if (marker.purpose) {
        var purpose = document.createElement('span');
        purpose.className = 'poi-chip';
        purpose.textContent = '용도 · ' + marker.purpose;
        meta.appendChild(purpose);
      }
      if (marker.cameraCount > 0) {
        var count = document.createElement('span');
        count.className = 'poi-chip';
        count.textContent = '카메라 ' + marker.cameraCount + '대';
        meta.appendChild(count);
      }
      meta.style.display = meta.childElementCount > 0 ? 'flex' : 'none';
      var hint = document.getElementById('poi-hint');
      hint.textContent = HINT[marker.type] || '';
      hint.style.display = hint.textContent ? 'block' : 'none';
      var phone = document.getElementById('poi-phone');
      phone.textContent = marker.phone || '';
      phone.href = marker.phone ? 'tel:' + marker.phone.replace(/[^0-9+]/g, '') : '';
      phone.style.display = marker.phone ? 'block' : 'none';
      document.getElementById('poi-card').classList.add('visible');
      notifyPoiCardHeight();
    }

    document.getElementById('poi-close').addEventListener('click', hidePopup);

    function clear() {
      overlays.forEach(function (o) { o.setMap(null); });
      overlays = [];
      if (line) { line.setMap(null); line = null; }
    }

    function render(payload) {
      pendingPayload = payload;
      // 팝업 시작 위치는 지도 준비와 무관하게 즉시 반영한다(첫 payload 부터 상단 컨트롤과 안 겹치게).
      if (payload.poiCardTop) {
        document.getElementById('poi-card').style.top = payload.poiCardTop + 'px';
      }
      if (!map) { return; }
      clear();
      var c = payload.center;
      map.setCenter(new kakao.maps.LatLng(c.lat, c.lng));
      map.setLevel(payload.level);

      var selectedMarker = null;
      (payload.markers || []).forEach(function (m) {
        var el = document.createElement('div');
        el.innerHTML = markerHtml(m.type);
        if (isSafetySpot(m)) {
          el.style.cursor = 'pointer';
          el.addEventListener('click', function () { showPopup(m); });
        }
        if (markerKey(m) === selectedMarkerKey) {
          selectedMarker = m;
        }
        var overlay = new kakao.maps.CustomOverlay({
          position: new kakao.maps.LatLng(m.lat, m.lng),
          content: el,
          yAnchor: 0.5,
          xAnchor: 0.5,
          clickable: isSafetySpot(m),
        });
        overlay.setMap(map);
        overlays.push(overlay);
      });
      if (selectedMarker) {
        showPopup(selectedMarker);
      } else if (selectedMarkerKey) {
        hidePopup();
      }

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
    window.__centerOn = function (point) {
      if (map) { map.setCenter(new kakao.maps.LatLng(point.lat, point.lng)); }
    };
    window.__setHeading = function (heading) {
      var normalized = Number.isFinite(heading) ? heading : 0;
      document.getElementById('map').style.transform = 'rotate(' + (-normalized) + 'deg)';
    };

    kakao.maps.load(function () {
      // 로드 중 __update 가 이미 왔다면 그 최신분을 그린다 — 마운트 시점 __INITIAL__ 로 되돌리지 않는다.
      var start = pendingPayload || window.__INITIAL__ || { center: { lat: 37.5665, lng: 126.978 }, level: 4 };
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

export function KakaoMapView({
  center,
  level = 4,
  markers,
  path,
  currentLocation,
  heading = 0,
  showLocationControls = false,
  locationControlsBottomInset = 0,
  poiCardTopInset,
  onPoiCardHeightChange,
  style,
}: KakaoMapViewProps) {
  const webViewRef = useRef<WebView>(null);
  const [headingEnabled, setHeadingEnabled] = useState(false);
  const html: string = useMemo(() => buildHtml(KAKAO_JS_KEY), []);
  const payload: string = useMemo(
    () =>
      JSON.stringify({
        center,
        level,
        markers: markers ?? [],
        path: path ?? [],
        // 미지정이면 WebView 기본(top 12) 유지 — 상단 컨트롤이 없는 화면(홈 등)용.
        poiCardTop: poiCardTopInset ?? 0,
      }),
    [center, level, markers, path, poiCardTopInset],
  );

  const handleMessage = (event: WebViewMessageEvent) => {
    if (!onPoiCardHeightChange) {
      return;
    }
    try {
      const message: MapWebViewMessage = JSON.parse(
        event.nativeEvent.data,
      ) as MapWebViewMessage;
      if (
        message.type === MapWebViewMessageType.POI_CARD_HEIGHT &&
        Number.isFinite(message.height)
      ) {
        onPoiCardHeightChange(Math.max(0, message.height));
      }
    } catch {
      // 지도 외 출처의 postMessage — 무시.
    }
  };

  useEffect(() => {
    webViewRef.current?.injectJavaScript(
      `window.__update && window.__update(${payload}); true;`,
    );
  }, [payload]);

  useEffect(() => {
    const mapHeading = headingEnabled ? heading : 0;
    webViewRef.current?.injectJavaScript(
      `window.__setHeading && window.__setHeading(${mapHeading}); true;`,
    );
  }, [heading, headingEnabled]);

  const moveToCurrentLocation = () => {
    if (!currentLocation) {
      return;
    }
    webViewRef.current?.injectJavaScript(
      `window.__centerOn && window.__centerOn(${JSON.stringify(currentLocation)}); true;`,
    );
  };

  if (!KAKAO_JS_KEY) {
    return (
      <View style={[styles.fallback, style]}>
        <Text style={styles.fallbackText}>
          지도 키(kakaoJsKey)가 설정되지 않았습니다.
        </Text>
        <Text style={styles.fallbackHint}>
          app.json extra.kakaoJsKey에 Kakao JS 키를 넣어주세요.
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <WebView
        ref={webViewRef}
        style={styles.web}
        originWhitelist={["*"]}
        source={{ html, baseUrl: BASE_URL }}
        injectedJavaScriptBeforeContentLoaded={`window.__INITIAL__ = ${payload}; true;`}
        onMessage={handleMessage}
        javaScriptEnabled
        scrollEnabled={false}
        androidLayerType="hardware"
      />
      {showLocationControls && currentLocation && (
        <View
          style={[
            styles.controls,
            locationControlsBottomInset > 0
              ? { bottom: locationControlsBottomInset }
              : styles.controlsMiddle,
          ]}
        >
          <Pressable
            onPress={moveToCurrentLocation}
            accessibilityRole="button"
            accessibilityLabel="현재 위치로 이동"
            style={({ pressed }) => [
              styles.controlButton,
              pressed && styles.controlButtonPressed,
            ]}
          >
            <Text style={styles.locationIcon}>◎</Text>
          </Pressable>
          <Pressable
            onPress={() => setHeadingEnabled((enabled) => !enabled)}
            accessibilityRole="button"
            accessibilityLabel="휴대폰 방향으로 지도 회전"
            accessibilityState={{ selected: headingEnabled }}
            style={({ pressed }) => [
              styles.controlButton,
              headingEnabled && styles.controlButtonActive,
              pressed && styles.controlButtonPressed,
            ]}
          >
            <Text
              style={[
                styles.headingIcon,
                { transform: [{ rotate: `${heading}deg` }] },
              ]}
            >
              ▲
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
