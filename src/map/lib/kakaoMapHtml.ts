import { DEFAULT_MAP_CENTER, MapWebViewMessageType, MarkerCardLabel } from "../enums/map";
import { MapMarkerType } from "../../common/enums/map";
import { colors } from "../../common/lib/theme";
import {
  MAP_TILE_DARK_FILTER, MARKER_BORDER, MARKER_ICON_SVG, MARKER_HINT, MARKER_LABEL, MARKER_SEARCHABLE
} from "./kakaoMapMarkers";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";

const MAP_SHADOW: string = colors.mapShadow;
const CLOSE_GLYPH: string = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"'
  + ' stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const END_PIN: string = '<svg width="28" height="36" viewBox="0 0 28 36" style="display:block">'
  + '<path d="M14 34s-12-10.5-12-19a12 12 0 0 1 24 0c0 8.5-12 19-12 19z"'
  + ` fill="${colors.primary}" stroke="${colors.mapBase}" stroke-width="2"/>`
  + `<circle cx="14" cy="15" r="5" fill="${colors.mapBase}"/></svg>`;

/**
 * 공식문서: 좌표를 주소로 바꾸는 Geocoder 는 services 라이브러리를 함께 불러야 쓸 수 있습니다
 * https://apis.map.kakao.com/web/documentation/#services_Geocoder_coord2Address
 */
const SDK_LIBRARIES: string = "services";

export function makeKakaoMapHtml(jsKey: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <style>
    html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:${colors.mapBase};
      font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}
    #map{position:absolute;top:50%;left:50%;width:150vmax;height:150vmax;transform:translate(-50%,-50%);
      background:${colors.mapBase};transform-origin:center center;transition:transform .6s ease-out;}
    #map img[src*="daumcdn"]:not([src*="mapjsapi"]){filter:${MAP_TILE_DARK_FILTER};}

    #poi-card{display:none;position:absolute;z-index:100;left:12px;right:12px;bottom:0;box-sizing:border-box;
      flex-direction:column;gap:10px;padding:12px 8px 14px 14px;background:${colors.backgroundRaised};
      border:1px solid ${colors.border};border-radius:20px;box-shadow:0 12px 32px ${MAP_SHADOW};
      color:${colors.text};}
    #poi-card.docked{left:0;right:0;gap:14px;padding:12px 20px 20px;background:${colors.sheet};border:0;
      border-radius:24px 24px 0 0;box-shadow:0 -12px 32px ${MAP_SHADOW};}
    #poi-card.visible{display:flex;}
    #poi-handle{display:none;align-self:center;width:40px;height:4px;border-radius:9999px;
      background:${colors.outline};}
    #poi-card.docked #poi-handle{display:block;}
    #poi-head{display:flex;align-items:center;gap:12px;}
    #poi-dot{display:flex;align-items:center;justify-content:center;width:48px;height:48px;box-sizing:border-box;
      border-radius:9999px;flex:none;background:${colors.markerFill};border:3px solid ${colors.outline};}
    #poi-title{flex:1;min-width:0;display:flex;flex-direction:column;}
    #poi-label{margin:0;font-size:18px;line-height:1.35;font-weight:700;}
    #poi-meta{font-size:13px;color:${colors.textDim};}
    #poi-close{display:flex;align-items:center;justify-content:center;flex:none;width:44px;height:44px;
      padding:0;border:0;border-radius:12px;background:transparent;color:${colors.textDim};}
    #poi-hint{margin:0;font-size:15px;line-height:1.5;color:${colors.textLight};}
    #poi-facts{display:none;flex-direction:column;margin:0;border-top:1px solid ${colors.border};}
    .poi-fact{display:flex;justify-content:space-between;gap:12px;padding:10px 0;font-size:14px;
      border-bottom:1px solid ${colors.border};}
    .poi-fact dt{flex:none;color:${colors.textDim};}
    .poi-fact dd{margin:0;font-weight:600;text-align:right;}
    #poi-go{display:none;align-items:center;justify-content:center;height:52px;border:0;border-radius:16px;
      background:${colors.primary};color:${colors.onPrimaryText};font-size:16px;font-weight:700;font-family:inherit;}
    #poi-note{margin:0;font-size:12px;color:${colors.textWeak};}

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
    .owl-halo{position:absolute;top:0;left:0;width:56px;height:56px;border-radius:9999px;
      background:${colors.purple};opacity:.5;}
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
    .route-badge{display:flex;align-items:center;justify-content:center;box-sizing:border-box;height:28px;
      min-width:56px;padding:0 10px;border-radius:14px;font-size:15px;font-weight:700;white-space:nowrap;
      background:${colors.panel};color:${colors.text};}
    .route-badge.selected{background:${colors.primary};color:${colors.onPrimaryText};}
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
  <div id="poi-card" role="dialog" aria-labelledby="poi-label">
    <span id="poi-handle"></span>
    <div id="poi-head">
      <span id="poi-dot"></span>
      <div id="poi-title">
        <h2 id="poi-label"></h2>
        <span id="poi-meta"></span>
      </div>
      <button id="poi-close" type="button" aria-label="${MarkerCardLabel.CLOSE}">${CLOSE_GLYPH}</button>
    </div>
    <p id="poi-hint"></p>
    <dl id="poi-facts">
      <div class="poi-fact"><dt>${MarkerCardLabel.NAME}</dt><dd id="poi-name"></dd></div>
      <div class="poi-fact" id="poi-address-row"><dt>${MarkerCardLabel.ADDRESS}</dt><dd id="poi-address"></dd></div>
    </dl>
    <button id="poi-go" type="button">${MarkerCardLabel.ROUTE_HERE}</button>
    <p id="poi-note">${MarkerCardLabel.SOURCE_NOTE}</p>
  </div>
  <script src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=${jsKey}&autoload=false&libraries=${SDK_LIBRARIES}" onerror="window.__sdkLoadFailed = true"></script>
  <script>
    var map = null;
    var overlays = [];
    var selectedMarkerKey = null;
    var meOverlay = null;
    var meEl = null;
    var directionDeg = 0;
    var mapHeadingDeg = 0;
    var LINK_MIN_M = 8;
    var ON_PATH_M = 40;
    var PATH_ARROW_GAP_M = 55;
    var MAX_PATH_ARROWS = 90;
    var MIN_MAP_LEVEL = 1;
    var MAX_MAP_LEVEL = 14;
    var POSITION_ADDRESS_STEP_M = 30;
    var geocoder = null;
    var lastCenterPickKey = '';
    var lastAddressPoint = null;
    var lastFocusRequestId = 0;
    var showsDirection = false;
    var pendingPayload = null;
    var BORDER = ${JSON.stringify(MARKER_BORDER)};
    var GLYPH = ${JSON.stringify(MARKER_ICON_SVG)};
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

    function markerHtml(type, isSelected) {
      if (type === '${MapMarkerType.CURRENT_LOCATION}') {
        return '<div class="owl-wrap" style="transform:translate(-50%,-72%)">'
          + '<div class="owl-dir"><div class="owl-dir-arrow"></div></div>'
          + '<div class="owl-body">'
          + '<div class="owl-bubble"></div><div class="owl-halo"></div><div class="owl-shadow"></div>'
          + '<div class="owl-wing owl-wing-l"></div><div class="owl-wing owl-wing-r"></div>'
          + '<img class="owl-fly" src="${OWL_STATIC_DATA_URI}" alt="현재 위치"/>'
          + '</div></div>';
      }
      if (type === '${MapMarkerType.START}') {
        return '<div style="width:22px;height:22px;box-sizing:border-box;border-radius:9999px;'
          + 'background:${colors.text};border:5px solid ' + BORDER[type] + ';transform:translate(-50%,-50%)"></div>';
      }
      if (type === '${MapMarkerType.END}') {
        return '<div style="transform:translate(-50%,-100%)">${END_PIN}</div>';
      }
      var color = BORDER[type] || '${colors.outline}';
      var size = isSelected ? 40 : 30;
      var shadow = isSelected
        ? '0 0 0 4px ${colors.primaryBorder},0 6px 14px ${MAP_SHADOW}' : '0 2px 6px ${MAP_SHADOW}';
      return '<div class="spot" style="display:flex;align-items:center;justify-content:center;width:' + size
        + 'px;height:' + size + 'px;box-sizing:border-box;border-radius:9999px;background:${colors.markerFill};'
        + 'border:3px solid ' + color + ';box-shadow:' + shadow + ';transform:translate(-50%,-50%)">'
        + '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="${colors.primaryDark}"'
        + ' stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (GLYPH[type] || '') + '</svg></div>';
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

    function post(message) {
      if (!window.ReactNativeWebView) { return; }
      window.ReactNativeWebView.postMessage(JSON.stringify(message));
    }

    function addressOf(point, done) {
      if (!kakao.maps.services) { done(''); return; }
      if (!geocoder) { geocoder = new kakao.maps.services.Geocoder(); }
      geocoder.coord2Address(point.lng, point.lat, function (result, status) {
        if (status !== kakao.maps.services.Status.OK || !result.length) { done(''); return; }
        var road = result[0].road_address;
        var lot = result[0].address;
        done(road ? road.address_name : (lot ? lot.address_name : ''));
      });
    }

    function mapCenterPoint() {
      var c = map.getCenter();
      return { lat: c.getLat(), lng: c.getLng() };
    }

    function notifyCenterPick() {
      if (!map || !pendingPayload || !pendingPayload.isCenterPickEnabled) {
        lastCenterPickKey = '';
        return;
      }
      var point = mapCenterPoint();
      var key = point.lat.toFixed(6) + ',' + point.lng.toFixed(6);
      if (key === lastCenterPickKey) { return; }
      lastCenterPickKey = key;
      addressOf(point, function (address) {
        if (key !== lastCenterPickKey) { return; }
        post({
          type: '${MapWebViewMessageType.CENTER_PICK}',
          center: { lat: point.lat, lng: point.lng, address: address }
        });
      });
    }

    function notifyPositionAddress(payload) {
      if (!payload.isPositionAddressEnabled) {
        lastAddressPoint = null;
        return;
      }
      var me = findMarker(payload.markers || [], '${MapMarkerType.CURRENT_LOCATION}');
      if (!me) { return; }
      if (lastAddressPoint && metersBetween(lastAddressPoint, me) < POSITION_ADDRESS_STEP_M) { return; }
      lastAddressPoint = { lat: me.lat, lng: me.lng };
      addressOf(lastAddressPoint, function (address) {
        post({ type: '${MapWebViewMessageType.POSITION_ADDRESS}', address: address });
      });
    }

    function applyMarkerFocus(payload) {
      var focus = payload.focusedMarkerType;
      if (!focus || !focus.requestId || focus.requestId === lastFocusRequestId) { return; }
      lastFocusRequestId = focus.requestId;
      var markers = payload.markers || [];
      var from = findMarker(markers, '${MapMarkerType.CURRENT_LOCATION}') || mapCenterPoint();
      var nearest = null;
      var nearestMeters = Infinity;
      markers.forEach(function (m) {
        if (m.type !== focus.type) { return; }
        var meters = metersBetween(from, m);
        if (meters < nearestMeters) {
          nearestMeters = meters;
          nearest = m;
        }
      });
      if (!nearest) { return; }
      selectedMarkerKey = markerKey(nearest);
      followsUser = false;
      map.panTo(new kakao.maps.LatLng(nearest.lat, nearest.lng));
    }

    function notifyPoiCardHeight() {
      var card = document.getElementById('poi-card');
      var height = card.classList.contains('visible') ? card.offsetHeight : 0;
      post({ type: '${MapWebViewMessageType.MARKER_CARD_HEIGHT}', height: height });
    }

    function formatMeters(meters) {
      if (meters >= 1000) { return (meters / 1000).toFixed(1) + 'km'; }
      return Math.max(10, Math.round(meters / 10) * 10) + 'm';
    }

    function pathProgress(path, point) {
      var best = { along: 0, off: Infinity, index: 0, lat: point.lat, lng: point.lng };
      var walked = 0;
      var mPerLat = 111320;
      var mPerLng = mPerLat * Math.cos(point.lat * Math.PI / 180);
      for (var i = 1; i < path.length; i++) {
        var bx = (path[i].lng - path[i - 1].lng) * mPerLng;
        var by = (path[i].lat - path[i - 1].lat) * mPerLat;
        var px = (point.lng - path[i - 1].lng) * mPerLng;
        var py = (point.lat - path[i - 1].lat) * mPerLat;
        var lengthSq = bx * bx + by * by;
        var t = lengthSq > 0 ? Math.min(1, Math.max(0, (px * bx + py * by) / lengthSq)) : 0;
        var off = Math.hypot(px - bx * t, py - by * t);
        var length = Math.sqrt(lengthSq);
        if (off < best.off) {
          best = {
            along: walked + length * t, off: off, index: i,
            lat: path[i - 1].lat + (path[i].lat - path[i - 1].lat) * t,
            lng: path[i - 1].lng + (path[i].lng - path[i - 1].lng) * t
          };
        }
        walked += length;
      }
      return best;
    }

    function cardMeta(marker, payload) {
      var me = findMarker(payload.markers || [], '${MapMarkerType.CURRENT_LOCATION}');
      if (!me) { return ''; }
      var path = payload.path || [];
      if (path.length > 1) {
        var mine = pathProgress(path, me);
        if (mine.off <= ON_PATH_M) {
          var ahead = pathProgress(path, marker).along - mine.along;
          return ahead < 0 ? '${MarkerCardLabel.PASSED}'
            : '${MarkerCardLabel.AHEAD_FRONT}' + formatMeters(ahead) + '${MarkerCardLabel.AHEAD_BACK}';
        }
      }
      return '${MarkerCardLabel.FROM_ME_FRONT}' + formatMeters(metersBetween(me, marker));
    }

    function hideCard() {
      var card = document.getElementById('poi-card');
      if (!card.classList.contains('visible')) { return; }
      card.classList.remove('visible');
      notifyPoiCardHeight();
    }

    function showCard(marker, payload) {
      var dot = document.getElementById('poi-dot');
      dot.style.borderColor = BORDER[marker.type] || '${colors.outline}';
      dot.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="${colors.primaryDark}"'
        + ' stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (GLYPH[marker.type] || '') + '</svg>';
      document.getElementById('poi-label').textContent = LABEL[marker.type] || marker.type;
      document.getElementById('poi-meta').textContent = cardMeta(marker, payload);
      document.getElementById('poi-hint').textContent = HINT[marker.type] || '';
      var name = marker.name.trim();
      var isPlace = SEARCHABLE.indexOf(marker.type) >= 0 && name !== '';
      document.getElementById('poi-facts').style.display = isPlace ? 'flex' : 'none';
      document.getElementById('poi-name').textContent = name;
      document.getElementById('poi-address').textContent = marker.address;
      document.getElementById('poi-address-row').style.display = marker.address ? 'flex' : 'none';
      var go = document.getElementById('poi-go');
      go.style.display = isPlace ? 'flex' : 'none';
      go.onclick = function () {
        post({
          type: '${MapWebViewMessageType.ROUTE_TO_MARKER}',
          place: { name: name, address: marker.address, lat: marker.lat, lng: marker.lng }
        });
      };
      var card = document.getElementById('poi-card');
      card.classList.toggle('docked', !!payload.isMarkerCardDocked);
      card.style.bottom = (payload.markerCardBottomInset || 0) + 'px';
      card.classList.add('visible');
      notifyPoiCardHeight();
    }

    function selectMarker(key) {
      selectedMarkerKey = key === selectedMarkerKey ? null : key;
      if (pendingPayload) { render(pendingPayload); }
    }

    document.getElementById('poi-close').addEventListener('click', function () { selectMarker(selectedMarkerKey); });

    function clear() {
      overlays.forEach(function (o) { o.setMap(null); });
      overlays = [];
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
      var progress = start ? pathProgress(path, start) : null;
      var isWalkingOnPath = !!progress && progress.off <= ON_PATH_M && progress.along >= LINK_MIN_M;
      if (!isWalkingOnPath) { drawDashedLink(start, path[0]); }
      drawDashedLink(path[path.length - 1], findMarker(markers, '${MapMarkerType.END}'));
    }

    function drawLine(points, weight, color, opacity, style) {
      if (points.length < 2) { return; }
      var polyline = new kakao.maps.Polyline({
        path: points.map(function (p) { return new kakao.maps.LatLng(p.lat, p.lng); }),
        strokeWeight: weight, strokeColor: color, strokeOpacity: opacity, strokeStyle: style
      });
      polyline.setMap(map);
      overlays.push(polyline);
    }

    function drawRoute(payload) {
      var path = payload.path || [];
      if (path.length < 2) { return; }
      var ahead = path;
      var me = findMarker(payload.markers || [], '${MapMarkerType.CURRENT_LOCATION}');
      var mine = me ? pathProgress(path, me) : null;
      if (mine && mine.off <= ON_PATH_M && mine.along >= LINK_MIN_M) {
        var here = { lat: mine.lat, lng: mine.lng };
        drawLine(path.slice(0, mine.index).concat([here]), 6, '${colors.textWeak}', 0.8, 'shortdot');
        ahead = [here].concat(path.slice(mine.index));
      }
      drawLine(ahead, 14, '${colors.mapBase}', 1, 'solid');
      drawLine(ahead, 8, '${colors.primary}', 1, 'solid');
      drawPathArrows(ahead);
    }

    function pathMidpoint(path) {
      var total = 0;
      for (var n = 1; n < path.length; n++) {
        total += metersBetween(path[n - 1], path[n]);
      }
      var walked = 0;
      for (var i = 1; i < path.length; i++) {
        var segment = metersBetween(path[i - 1], path[i]);
        if (segment > 0 && walked + segment >= total / 2) {
          var t = (total / 2 - walked) / segment;
          return {
            lat: path[i - 1].lat + (path[i].lat - path[i - 1].lat) * t,
            lng: path[i - 1].lng + (path[i].lng - path[i - 1].lng) * t
          };
        }
        walked += segment;
      }
      return path[0];
    }

    function drawRouteBadge(path, label, isSelected) {
      if (!label || path.length < 2) { return; }
      var el = document.createElement('div');
      el.className = isSelected ? 'route-badge selected' : 'route-badge';
      el.textContent = label;
      var middle = pathMidpoint(path);
      var overlay = new kakao.maps.CustomOverlay({
        position: new kakao.maps.LatLng(middle.lat, middle.lng), content: el,
        yAnchor: 0.5, xAnchor: 0.5, clickable: false, zIndex: isSelected ? 2 : 1
      });
      overlay.setMap(map);
      overlays.push(overlay);
    }

    function drawAlternativeRoutes(payload) {
      (payload.alternativeRoutes || []).forEach(function (route) {
        drawLine(route.path, 5, '${colors.textWeak}', 1, 'solid');
      });
    }

    function drawRouteBadges(payload) {
      (payload.alternativeRoutes || []).forEach(function (route) {
        drawRouteBadge(route.path, route.label, false);
      });
      drawRouteBadge(payload.path || [], payload.selectedRouteLabel, true);
    }

    function alternativePoints(payload) {
      var points = [];
      (payload.alternativeRoutes || []).forEach(function (route) { points = points.concat(route.path); });
      return points;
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
      var fixed = (payload.path || []).concat(alternativePoints(payload))
        .concat((payload.markers || []).filter(isFixedRoutePoint));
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
      var points = path.concat(alternativePoints(payload)).concat(ends);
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
      if (!map) { return; }
      clear();
      applyMarkerFocus(payload);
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
        var isSelected = markerKey(m) === selectedMarkerKey;
        var el = document.createElement('div');
        el.innerHTML = markerHtml(m.type, isSelected);
        if (isSafetySpot(m)) {
          el.style.cursor = 'pointer';
          el.addEventListener('click', function () { selectMarker(markerKey(m)); });
        }
        if (isSelected) {
          selectedMarker = m;
        }
        var overlay = new kakao.maps.CustomOverlay({
          position: new kakao.maps.LatLng(m.lat, m.lng), content: el, yAnchor: 0.5, xAnchor: 0.5,
          clickable: isSafetySpot(m), zIndex: isSelected ? 3 : 1
        });
        overlay.setMap(map);
        overlays.push(overlay);
      });
      if (!hasMe && meOverlay) {
        meOverlay.setMap(null);
      }
      if (selectedMarker) {
        showCard(selectedMarker, payload);
      } else {
        selectedMarkerKey = null;
        hideCard();
      }

      drawAlternativeRoutes(payload);
      drawRoute(payload);
      drawEndpointLinks(payload);
      drawRouteBadges(payload);
      notifyCenterPick();
      notifyPositionAddress(payload);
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
        kakao.maps.event.addListener(map, 'idle', notifyCenterPick);
        render(start);
      });
    }
  </script>
</body>
</html>`;
}
