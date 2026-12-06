import { DEFAULT_MAP_CENTER, MapWebViewMessageType } from "../enums/map";
import { MapMarkerType } from "../../common/enums/map";
import { colors } from "../../common/lib/theme";
import {
  MARKER_BORDER, MARKER_GLYPH, MARKER_HINT, MARKER_LABEL, MARKER_SEARCHABLE
} from "./kakaoMapMarkers";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";

const MAP_SHADOW: string = colors.mapShadow;
const CLOSE_GLYPH: string = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"'
  + ' stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';

export function buildKakaoMapHtml(jsKey: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <style>
    html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:${colors.bg};
      font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}
    #map{position:absolute;top:50%;left:50%;width:150vmax;height:150vmax;transform:translate(-50%,-50%);
      background:${colors.bg};transform-origin:center center;transition:transform .6s ease-out;}

    #poi-card{display:none;position:absolute;z-index:100;top:12px;left:12px;right:12px;padding:16px;
      box-sizing:border-box;background:${colors.sheet};border-radius:20px;
      box-shadow:0 8px 24px ${MAP_SHADOW};color:${colors.text};}
    #poi-card.visible{display:flex;gap:12px;align-items:flex-start;}
    #poi-dot{display:flex;align-items:center;justify-content:center;width:48px;height:48px;box-sizing:border-box;
      border-radius:9999px;flex:none;background:${colors.markerFill};border:3px solid ${colors.outline};}
    #poi-content{min-width:0;flex:1;}
    #poi-label{font-size:18px;line-height:1.35;font-weight:700;}
    #poi-name{font-size:13px;color:${colors.textDim};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
    #poi-purpose{display:none;font-size:14px;font-weight:600;color:${colors.text};margin-top:8px;}
    #poi-address{font-size:14px;line-height:1.5;color:${colors.textDim};margin-top:4px;}
    #poi-hint{font-size:15px;line-height:1.5;color:${colors.textLight};margin-top:10px;}
    #poi-meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}
    .poi-chip{font-size:13px;font-weight:600;border-radius:9999px;padding:4px 10px;background:${colors.panel};}
    #poi-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;}
    .poi-action{display:none;align-items:center;justify-content:center;height:44px;padding:0 16px;box-sizing:border-box;
      border-radius:16px;font-size:15px;font-weight:700;font-family:inherit;}
    #poi-phone{background:transparent;border:1.5px solid ${colors.outline};color:${colors.text};}
    #poi-map-link{background:${colors.primary};border:0;color:${colors.primaryInk};}
    #poi-close{display:flex;align-items:center;justify-content:center;flex:none;width:44px;height:44px;margin:-8px;
      padding:0;border:0;border-radius:12px;background:transparent;color:${colors.textDim};}

    @keyframes owl-float{0%,100%{transform:translateY(0) rotate(-3deg);}50%{transform:translateY(-6px) rotate(3deg);}}
    @keyframes owl-fly{0%,100%{transform:translateY(0) rotate(-2deg);}50%{transform:translateY(-10px) rotate(2deg);}}
    @keyframes owl-bubble-float{0%,100%{transform:translateX(-50%) translateY(0);}
      50%{transform:translateX(-50%) translateY(-6px);}}
    @keyframes owl-bubble-fly{0%,100%{transform:translateX(-50%) translateY(0);}
      50%{transform:translateX(-50%) translateY(-10px);}}
    @keyframes owl-shadow{0%,100%{transform:scaleX(1);opacity:.34;}50%{transform:scaleX(.72);opacity:.2;}}
    @keyframes owl-wing-l{from{transform:rotate(14deg);}to{transform:rotate(-40deg);}}
    @keyframes owl-wing-r{from{transform:rotate(-14deg);}to{transform:rotate(40deg);}}

    .owl-wrap{position:relative;width:56px;height:62px;}
    .owl-fly{position:absolute;top:0;left:0;width:56px;height:56px;animation:owl-float 2.2s ease-in-out infinite;}
    .owl-shadow{position:absolute;bottom:2px;left:14px;width:28px;height:6px;border-radius:9999px;
      background:${colors.shadow};filter:blur(2px);animation:owl-shadow 2.2s ease-in-out infinite;}
    .owl-wing{display:none;position:absolute;top:22px;width:24px;height:16px;box-sizing:border-box;
      background:#6e4f44;border:2px solid #5a3d34;}
    .owl-wing-l{left:-12px;border-radius:100% 30% 85% 25%/95% 35% 80% 30%;transform-origin:100% 50%;
      animation:owl-wing-l .32s ease-in-out infinite alternate;}
    .owl-wing-r{right:-12px;border-radius:30% 100% 25% 85%/35% 95% 30% 80%;transform-origin:0% 50%;
      animation:owl-wing-r .32s ease-in-out infinite alternate;}
    .owl-wrap.moving .owl-fly{animation:none;}
    .owl-wrap.moving .owl-wing{display:block;}
    .owl-wrap.moving .owl-bubble{animation:owl-bubble-fly 1s ease-in-out infinite;}
    .owl-dir{position:absolute;left:50%;top:28px;width:0;height:0;transform-origin:0 0;transition:transform .5s ease-out;}
    .owl-dir-arrow{position:absolute;left:-8px;top:-38px;width:0;height:0;
      border-left:8px solid transparent;border-right:8px solid transparent;border-bottom:13px solid ${colors.text};
      filter:drop-shadow(0 1px 2px ${MAP_SHADOW});}
    .owl-dir-arrow:after{content:"";position:absolute;left:-5px;top:3px;width:0;height:0;
      border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:8px solid ${colors.primary};}
    .owl-body{position:absolute;inset:0;transform-origin:50% 45%;transition:transform .6s ease-out;}
    .path-arrow{width:0;height:0;border-left:3px solid transparent;border-right:3px solid transparent;
      border-bottom:7px solid ${colors.mapBase};}

    .owl-bubble{position:absolute;left:50%;bottom:calc(100% + 10px);transform:translateX(-50%);
      width:max-content;max-width:280px;padding:12px 16px;text-align:center;
      background:${colors.mapSurface};border:1px solid ${colors.primaryBorder};border-radius:16px;
      box-shadow:0 6px 18px ${MAP_SHADOW};color:${colors.text};font-size:15px;line-height:1.45;
      animation:owl-bubble-float 2.2s ease-in-out infinite;}
    .owl-bubble b{display:block;font-size:16px;font-weight:700;margin-bottom:2px;}
    .owl-bubble:after{content:"";position:absolute;left:50%;top:100%;width:0;height:0;margin-left:-6px;
      border-left:6px solid transparent;border-right:6px solid transparent;
      border-top:7px solid ${colors.primaryBorder};}
  </style>
</head>
<body>
  <div id="map"></div>
  <div id="poi-card">
    <span id="poi-dot"></span>
    <div id="poi-content">
      <div id="poi-label"></div>
      <div id="poi-name"></div>
      <div id="poi-purpose"></div>
      <div id="poi-address"></div>
      <div id="poi-meta"></div>
      <div id="poi-hint"></div>
      <div id="poi-actions">
        <button id="poi-phone" class="poi-action" type="button"></button>
        <button id="poi-map-link" class="poi-action" type="button">카카오맵에서 보기</button>
      </div>
    </div>
    <button id="poi-close" type="button" aria-label="정보 닫기">${CLOSE_GLYPH}</button>
  </div>
  <script src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=${jsKey}&autoload=false" onerror="window.__sdkLoadFailed = true"></script>
  <script>
    var map = null;
    var overlays = [];
    var line = null;
    var selectedMarkerKey = null;
    var meOverlay = null;
    var meEl = null;
    var directionDeg = 0;
    var mapHeadingDeg = 0;
    var LINK_MIN_M = 8;
    var PATH_ARROW_GAP_M = 55;
    var MAX_PATH_ARROWS = 90;
    var MIN_MAP_LEVEL = 1;
    var MAX_MAP_LEVEL = 14;
    var showsDirection = false;
    var pendingPayload = null;
    var BORDER = ${JSON.stringify(MARKER_BORDER)};
    var GLYPH = ${JSON.stringify(MARKER_GLYPH)};
    var LABEL = ${JSON.stringify(MARKER_LABEL)};
    var HINT = ${JSON.stringify(MARKER_HINT)};
    var SEARCHABLE = ${JSON.stringify(MARKER_SEARCHABLE)};

    function sizeMapLayer() {
      var side = Math.ceil(Math.hypot(window.innerWidth, window.innerHeight));
      if (side <= 0) { return; }
      var el = document.getElementById('map');
      if (el.offsetWidth === side) { return; }
      el.style.width = side + 'px';
      el.style.height = side + 'px';
      if (map) { map.relayout(); }
    }
    sizeMapLayer();
    window.addEventListener('resize', sizeMapLayer);

    function mapOverflow() {
      var el = document.getElementById('map');
      return {
        x: Math.max(0, (el.offsetWidth - window.innerWidth) / 2),
        y: Math.max(0, (el.offsetHeight - window.innerHeight) / 2)
      };
    }

    function markerKey(marker) {
      return [marker.type, marker.lat, marker.lng].join(':');
    }

    function isSafetySpot(marker) {
      return marker.type !== '${MapMarkerType.START}' && marker.type !== '${MapMarkerType.END}'
        && marker.type !== '${MapMarkerType.CURRENT_LOCATION}';
    }

    function labelPin(text, bg, ink) {
      return '<div style="transform:translate(-50%,calc(-100% + 6px));display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 2px 4px ${MAP_SHADOW})">'
        + '<div style="background:' + bg + ';color:' + ink + ';font-size:12px;font-weight:700;padding:4px 11px;border-radius:9999px;white-space:nowrap">' + text + '</div>'
        + '<div style="width:2px;height:7px;background:' + bg + '"></div>'
        + '<div style="width:8px;height:8px;border-radius:9999px;background:${colors.markerFill};border:2.5px solid ' + bg + '"></div>'
        + '</div>';
    }

    function markerHtml(type) {
      if (type === '${MapMarkerType.CURRENT_LOCATION}') {
        return '<div class="owl-wrap" style="transform:translate(-50%,-72%)">'
          + '<div class="owl-dir"><div class="owl-dir-arrow"></div></div>'
          + '<div class="owl-body">'
          + '<div class="owl-bubble"></div>'
          + '<div class="owl-shadow"></div><div class="owl-wing owl-wing-l"></div><div class="owl-wing owl-wing-r"></div>'
          + '<img class="owl-fly" src="${OWL_STATIC_DATA_URI}" alt="현재 위치"/>'
          + '</div></div>';
      }
      if (type === '${MapMarkerType.START}') {
        return labelPin('출발', BORDER[type], '${colors.text}');
      }
      if (type === '${MapMarkerType.END}') {
        return labelPin('도착', BORDER[type], '${colors.primaryInk}');
      }
      var color = BORDER[type] || '${colors.outline}';
      var glyph = GLYPH[type];
      if (!glyph) {
        return '<div style="width:18px;height:18px;box-sizing:border-box;border-radius:9999px;background:${colors.markerFill};border:3px solid ' + color + ';box-shadow:0 2px 6px ${MAP_SHADOW};transform:translate(-50%,-50%)"></div>';
      }
      return '<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;box-sizing:border-box;border-radius:9999px;background:${colors.markerFill};border:3px solid ' + color + ';box-shadow:0 2px 6px ${MAP_SHADOW};transform:translate(-50%,-50%)"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="${colors.primaryDeep}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + glyph + '</svg></div>';
    }

    function syncMeMarker(marker, payload) {
      if (!meEl) {
        meEl = document.createElement('div');
        meEl.innerHTML = markerHtml('${MapMarkerType.CURRENT_LOCATION}');
        meOverlay = new kakao.maps.CustomOverlay({
          position: new kakao.maps.LatLng(marker.lat, marker.lng), content: meEl,
          yAnchor: 0.5, xAnchor: 0.5, clickable: false
        });
      } else {
        meOverlay.setPosition(new kakao.maps.LatLng(marker.lat, marker.lng));
      }
      meOverlay.setMap(map);
      updateMeMarker(payload);
    }

    function updateMeMarker(payload) {
      var wrap = meEl.querySelector('.owl-wrap');
      if (payload.isCurrentLocationMoving) {
        wrap.classList.add('moving');
      } else {
        wrap.classList.remove('moving');
      }
      showsDirection = !!payload.shouldShowHeadingIndicator;
      applyOwlDirection();
      keepOwlUpright();
      var bubble = wrap.querySelector('.owl-bubble');
      bubble.style.display = payload.currentLocationBubbleTitle ? 'block' : 'none';
      if (payload.currentLocationBubbleTitle) {
        var title = document.createElement('b');
        title.textContent = payload.currentLocationBubbleTitle;
        bubble.replaceChildren(title, document.createTextNode(payload.currentLocationBubbleText || ''));
      }
    }

    function keepOwlUpright() {
      if (!meEl) { return; }
      var body = meEl.querySelector('.owl-body');
      if (body) { body.style.transform = 'rotate(' + mapHeadingDeg + 'deg)'; }
    }

    function applyOwlDirection() {
      if (!meEl) { return; }
      var direction = meEl.querySelector('.owl-dir');
      direction.style.display = showsDirection ? 'block' : 'none';
      if (showsDirection) {
        direction.style.transform = 'rotate(' + directionDeg + 'deg)';
      }
    }

    function openLink(url) {
      if (!window.ReactNativeWebView) { return; }
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: '${MapWebViewMessageType.OPEN_LINK}', url: url }));
    }

    function placeQuery(marker) {
      if (SEARCHABLE.indexOf(marker.type) < 0) { return ''; }
      var name = marker.name.trim();
      if (!name) { return ''; }
      var address = marker.address.trim();
      var region = address ? address.split(' ').slice(0, 2).join(' ') : '';
      return region ? region + ' ' + name : name;
    }

    function notifyPoiCardHeight() {
      if (!window.ReactNativeWebView) { return; }
      var card = document.getElementById('poi-card');
      var height = card.classList.contains('visible') ? card.offsetHeight : 0;
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: '${MapWebViewMessageType.MARKER_CARD_HEIGHT}', height: height }));
    }

    function hidePopup() {
      selectedMarkerKey = null;
      document.getElementById('poi-card').classList.remove('visible');
      notifyPoiCardHeight();
    }

    function showPopup(marker) {
      selectedMarkerKey = markerKey(marker);
      var dot = document.getElementById('poi-dot');
      dot.style.borderColor = BORDER[marker.type] || '${colors.outline}';
      dot.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="${colors.primaryDeep}"'
        + ' stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (GLYPH[marker.type] || '') + '</svg>';
      document.getElementById('poi-label').textContent = LABEL[marker.type] || marker.type;
      var poiName = marker.name.trim();
      document.getElementById('poi-name').textContent = poiName || '관리기관 정보 없음';
      var address = document.getElementById('poi-address');
      address.textContent = marker.address;
      address.style.display = marker.address ? 'block' : 'none';
      var purpose = document.getElementById('poi-purpose');
      purpose.textContent = marker.purpose;
      purpose.style.display = marker.purpose ? 'block' : 'none';
      var meta = document.getElementById('poi-meta');
      meta.replaceChildren();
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
      var phoneNumber = marker.phone.trim();
      var phone = document.getElementById('poi-phone');
      phone.textContent = phoneNumber ? '전화 ' + phoneNumber : '';
      phone.style.display = phoneNumber ? 'inline-flex' : 'none';
      phone.onclick = function () { openLink('tel:' + phoneNumber.replace(/[^0-9+]/g, '')); };
      var query = placeQuery(marker);
      var mapLink = document.getElementById('poi-map-link');
      mapLink.style.display = query ? 'inline-flex' : 'none';
      mapLink.onclick = function () { openLink('https://map.kakao.com/?q=' + encodeURIComponent(query)); };
      document.getElementById('poi-card').classList.add('visible');
      notifyPoiCardHeight();
    }

    document.getElementById('poi-close').addEventListener('click', hidePopup);

    function clear() {
      overlays.forEach(function (o) { o.setMap(null); });
      overlays = [];
      if (line) { line.setMap(null); line = null; }
    }

    function metersBetween(a, b) {
      var mPerLat = 111320;
      var mPerLng = mPerLat * Math.cos(a.lat * Math.PI / 180);
      var dx = (b.lng - a.lng) * mPerLng;
      var dy = (b.lat - a.lat) * mPerLat;
      return Math.sqrt(dx * dx + dy * dy);
    }

    function bearingDeg(from, to) {
      var mPerLat = 111320;
      var mPerLng = mPerLat * Math.cos(from.lat * Math.PI / 180);
      var dx = (to.lng - from.lng) * mPerLng;
      var dy = (to.lat - from.lat) * mPerLat;
      return (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360;
    }

    function findMarker(markers, type) {
      for (var i = 0; i < markers.length; i++) {
        if (markers[i].type === type) { return markers[i]; }
      }
      return null;
    }

    function drawDashedLink(from, to) {
      if (!from || !to || metersBetween(from, to) < LINK_MIN_M) { return; }
      var link = new kakao.maps.Polyline({
        path: [new kakao.maps.LatLng(from.lat, from.lng), new kakao.maps.LatLng(to.lat, to.lng)],
        strokeWeight: 5, strokeColor: '${colors.primary}', strokeOpacity: 0.9, strokeStyle: 'shortdash'
      });
      link.setMap(map);
      overlays.push(link);
    }

    function drawEndpointLinks(payload) {
      var path = payload.path || [];
      if (path.length === 0) { return; }
      var markers = payload.markers || [];
      var start = findMarker(markers, '${MapMarkerType.CURRENT_LOCATION}')
        || findMarker(markers, '${MapMarkerType.START}');
      drawDashedLink(start, path[0]);
      drawDashedLink(path[path.length - 1], findMarker(markers, '${MapMarkerType.END}'));
    }

    function drawPathArrows(path) {
      var total = 0;
      for (var n = 1; n < path.length; n++) {
        total += metersBetween(path[n - 1], path[n]);
      }
      var gap = Math.max(PATH_ARROW_GAP_M, total / MAX_PATH_ARROWS);
      var walked = 0;
      var placed = 0;
      for (var i = 1; i < path.length && placed < MAX_PATH_ARROWS; i++) {
        var segment = metersBetween(path[i - 1], path[i]);
        walked += segment;
        if (walked < gap || segment === 0) { continue; }
        walked = 0;
        placed += 1;
        var el = document.createElement('div');
        el.className = 'path-arrow';
        el.style.transform = 'rotate(' + bearingDeg(path[i - 1], path[i]) + 'deg)';
        var overlay = new kakao.maps.CustomOverlay({
          position: new kakao.maps.LatLng(path[i].lat, path[i].lng), content: el,
          yAnchor: 0.5, xAnchor: 0.5, clickable: false
        });
        overlay.setMap(map);
        overlays.push(overlay);
      }
    }

    var lastFitKey = '';
    var followsUser = true;
    var appliedLevel = null;
    var ignoresNextZoomStart = false;

    function isFixedRoutePoint(marker) {
      return marker.type === '${MapMarkerType.START}' || marker.type === '${MapMarkerType.END}';
    }

    function fitKey(payload) {
      var fixed = (payload.path || []).concat((payload.markers || []).filter(isFixedRoutePoint));
      var first = fixed[0];
      var last = fixed[fixed.length - 1];
      return fixed.length + ':' + (first ? first.lat + ',' + first.lng : '')
        + ':' + (last ? last.lat + ',' + last.lng : '')
        + ':' + payload.fitPathBottomInset;
    }

    function setLevelKeepingFollow(level, options) {
      var reachable = Math.min(MAX_MAP_LEVEL, Math.max(MIN_MAP_LEVEL, level));
      if (reachable === map.getLevel()) { return; }
      ignoresNextZoomStart = true;
      map.setLevel(reachable, options);
    }

    function stopFollowingOnUserZoom() {
      if (ignoresNextZoomStart) {
        ignoresNextZoomStart = false;
        return;
      }
      followsUser = false;
    }

    function fitToPath(payload) {
      var path = payload.path || [];
      var ends = (payload.markers || []).filter(function (m) { return !isSafetySpot(m); });
      var points = path.concat(ends);
      if (!payload.fitPathBottomInset || points.length < 2) { return false; }
      var key = fitKey(payload);
      if (key === lastFitKey) { return true; }
      lastFitKey = key;
      var bounds = new kakao.maps.LatLngBounds();
      for (var i = 0; i < points.length; i++) {
        bounds.extend(new kakao.maps.LatLng(points[i].lat, points[i].lng));
      }
      var overflow = mapOverflow();
      map.setBounds(
        bounds,
        Math.round(overflow.y + (payload.markerCardTopInset || 0) + 28),
        Math.round(overflow.x + 28),
        Math.round(overflow.y + payload.fitPathBottomInset + 16),
        Math.round(overflow.x + 28)
      );
      return true;
    }

    function render(payload) {
      pendingPayload = payload;
      if (payload.markerCardTopInset) {
        document.getElementById('poi-card').style.top = payload.markerCardTopInset + 'px';
      }
      if (!map) { return; }
      clear();
      if (!fitToPath(payload) && followsUser) {
        var c = payload.center;
        map.setCenter(new kakao.maps.LatLng(c.lat, c.lng));
        if (payload.level !== appliedLevel) {
          appliedLevel = payload.level;
          setLevelKeepingFollow(payload.level);
        }
      }

      var selectedMarker = null;
      var hasMe = false;
      (payload.markers || []).forEach(function (m) {
        if (m.type === '${MapMarkerType.CURRENT_LOCATION}') {
          hasMe = true;
          syncMeMarker(m, payload);
          return;
        }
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
          position: new kakao.maps.LatLng(m.lat, m.lng), content: el, yAnchor: 0.5, xAnchor: 0.5,
          clickable: isSafetySpot(m)
        });
        overlay.setMap(map);
        overlays.push(overlay);
      });
      if (!hasMe && meOverlay) {
        meOverlay.setMap(null);
      }
      if (selectedMarker) {
        showPopup(selectedMarker);
      } else if (selectedMarkerKey) {
        hidePopup();
      }

      if (payload.path && payload.path.length > 1) {
        var pts = payload.path.map(function (p) { return new kakao.maps.LatLng(p.lat, p.lng); });
        line = new kakao.maps.Polyline({
          path: pts, strokeWeight: 8, strokeColor: '${colors.primary}', strokeOpacity: 0.9
        });
        line.setMap(map);
        drawPathArrows(payload.path);
      }
      drawEndpointLinks(payload);
    }

    window.__update = function (payload) { render(payload); };
    window.__centerOn = function (point) {
      followsUser = true;
      if (map) { map.setCenter(new kakao.maps.LatLng(point.lat, point.lng)); }
    };
    window.__zoomBy = function (zoomInSteps) {
      if (!map) { return; }
      setLevelKeepingFollow(map.getLevel() - zoomInSteps, { animate: true });
    };
    window.__setOwlDirection = function (deg) {
      var next = Number.isFinite(deg) ? deg : 0;
      var delta = ((next - directionDeg) % 360 + 540) % 360 - 180;
      directionDeg = directionDeg + delta;
      applyOwlDirection();
    };
    window.__setHeading = function (heading) {
      mapHeadingDeg = Number.isFinite(heading) ? heading : 0;
      document.getElementById('map').style.transform =
        'translate(-50%,-50%) rotate(' + (-mapHeadingDeg) + 'deg)';
      keepOwlUpright();
    };

    if (window.__sdkLoadFailed || typeof kakao === 'undefined' || !kakao.maps) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: '${MapWebViewMessageType.MAP_LOAD_FAILED}' }));
      }
    } else {
      kakao.maps.load(function () {
        sizeMapLayer();
        var start = pendingPayload || window.__INITIAL__;
        if (!start) {
          start = { center: ${JSON.stringify(DEFAULT_MAP_CENTER)}, level: 4 };
        }
        map = new kakao.maps.Map(document.getElementById('map'), {
          center: new kakao.maps.LatLng(start.center.lat, start.center.lng), level: start.level || 4
        });
        kakao.maps.event.addListener(map, 'dragstart', function () { followsUser = false; });
        kakao.maps.event.addListener(map, 'zoom_start', stopFollowingOnUserZoom);
        render(start);
      });
    }
  </script>
</body>
</html>`;
}
