import { MapWebViewMessageType } from "../enums/map";
import { colors } from "./theme";
import {
  MARKER_BORDER, MARKER_GLYPH, MARKER_HINT, MARKER_LABEL, MARKER_SEARCHABLE
} from "./kakaoMapMarkers";
import { OWL_MARKER_DATA_URI } from "./owlMarkerImage";
import { OWL_STATIC_DATA_URI } from "./owlStaticImage";

/**
 * 카카오 지도를 띄우는 WebView 문서. RN 은 아래 세 창구로만 이 문서와 이야기한다(경계 계약).
 *  - `window.__update(payload)`   : 중심·배율·마커·경로·팝업 시작 위치를 통째로 다시 그린다
 *  - `window.__centerOn(point)`   : 지도 중심만 옮긴다
 *  - `window.__setHeading(deg)`   : 지도를 휴대폰 방향으로 회전한다
 *  - `window.__setOwlDirection(deg)` : 부엉이 옆 방향 삼각형만 돌린다(지도는 그대로)
 *  - `window.__zoomBy(step)`      : 확대(+1)·축소(-1)
 *  - postMessage(MapWebViewMessage) : 팝업 높이(닫힘 = 0)·SDK 실패·링크 열기를 RN 으로 올려보낸다
 */
export function buildKakaoMapHtml(jsKey: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <style>
    html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:${colors.bg};font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}
    /* 회전해도 화면을 덮으려면 한 변이 화면 대각선 이상이어야 한다. 150vmax 는 어떤 화면비에서도
       대각선보다 크다 — sizeMapLayer 가 실제 대각선으로 줄여 준다(줄이기 전에도 검지 않게). */
    /* 방향 회전은 천천히 — 나침반 값이 튈 때마다 지도가 홱 돌면 눈이 따라가지 못한다. */
    #map{position:absolute;top:50%;left:50%;width:150vmax;height:150vmax;
      transform:translate(-50%,-50%);background:${colors.bg};transform-origin:center center;
      transition:transform .6s ease-out;}
    #poi-card{display:none;position:absolute;z-index:100;top:12px;left:12px;right:12px;padding:14px 16px;background:rgba(30,41,59,.97);border:1px solid #475569;border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.35);color:#f8fafc;}
    #poi-card.visible{display:flex;gap:12px;align-items:flex-start;}
    #poi-dot{width:12px;height:12px;border-radius:9999px;margin-top:5px;flex:none;}
    #poi-content{min-width:0;flex:1;}
    #poi-label{font-size:11px;font-weight:800;letter-spacing:.03em;}
    #poi-name{font-size:15px;font-weight:800;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
    #poi-purpose{display:none;font-size:12px;font-weight:700;color:#e2e8f0;margin-top:3px;}
    #poi-address,#poi-hint{font-size:11px;line-height:1.45;color:#cbd5e1;margin-top:5px;}
    #poi-meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px;}
    .poi-chip{font-size:11px;font-weight:700;border-radius:6px;padding:3px 6px;background:rgba(71,85,105,.8);}
    #poi-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;}
    .poi-action{display:none;align-items:center;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:800;}
    #poi-phone{background:rgba(59,130,246,.15);border:1px solid rgba(59,130,246,.35);color:#93c5fd;}
    #poi-map-link{background:rgba(16,185,129,.15);border:1px solid rgba(16,185,129,.4);color:#6ee7b7;}
    #poi-close{width:28px;height:28px;border:0;border-radius:9999px;background:transparent;color:#94a3b8;font-size:20px;line-height:24px;}
    /* 부엉이 마커 — 눈 깜빡임·고갯짓은 이미지(Noto 애니메이션 이모지)가 하고, 여기서는 지도 위를
       떠다니는 움직임과 그림자 호흡을 얹는다. 걷는 중(.moving)에는 날개를 펴고 저어 나는 모습이 된다. */
    @keyframes owl-float{0%,100%{transform:translateY(0) rotate(-3deg);}50%{transform:translateY(-6px) rotate(3deg);}}
    @keyframes owl-fly{0%,100%{transform:translateY(0) rotate(-2deg);}50%{transform:translateY(-10px) rotate(2deg);}}
    /* 말풍선은 부엉이와 같은 높이로 함께 뜬다. 글자가 기울면 읽기 나쁘니 회전은 빼고 위아래만,
       가운데 정렬(translateX)은 유지해야 해서 전용 keyframes 를 쓴다. */
    @keyframes owl-bubble-float{0%,100%{transform:translateX(-50%) translateY(0);}50%{transform:translateX(-50%) translateY(-6px);}}
    @keyframes owl-bubble-fly{0%,100%{transform:translateX(-50%) translateY(0);}50%{transform:translateX(-50%) translateY(-10px);}}
    @keyframes owl-shadow{0%,100%{transform:scaleX(1);opacity:.34;}50%{transform:scaleX(.72);opacity:.2;}}
    @keyframes owl-wing-l{from{transform:rotate(14deg);}to{transform:rotate(-40deg);}}
    @keyframes owl-wing-r{from{transform:rotate(-14deg);}to{transform:rotate(40deg);}}
    .owl-wrap{position:relative;width:56px;height:62px;}
    .owl-fly{position:absolute;top:0;left:0;width:56px;height:56px;animation:owl-float 2.2s ease-in-out infinite;}
    .owl-wrap.moving .owl-fly{animation:owl-fly 1s ease-in-out infinite;}
    .owl-shadow{position:absolute;bottom:2px;left:14px;width:28px;height:6px;border-radius:9999px;background:#0b1220;filter:blur(2px);animation:owl-shadow 2.2s ease-in-out infinite;}
    /* 날개 — 부엉이 그림에서 뽑은 접힌 날개 색(#6e4f44)과 외곽선 톤(#5a3d34)을 그대로 쓴다.
       몸통에 절반 넘게 겹쳐 어깨에서 나오게 두어야 한 마리로 읽힌다(따로 뜬 덩어리로 보이지 않게). */
    .owl-wing{display:none;position:absolute;top:22px;width:24px;height:16px;box-sizing:border-box;
      background:#6e4f44;border:2px solid #5a3d34;}
    .owl-wrap.moving .owl-wing{display:block;}
    .owl-wing-l{left:-12px;border-radius:100% 30% 85% 25%/95% 35% 80% 30%;transform-origin:100% 50%;animation:owl-wing-l .32s ease-in-out infinite alternate;}
    .owl-wing-r{right:-12px;border-radius:30% 100% 25% 85%/35% 95% 30% 80%;transform-origin:0% 50%;animation:owl-wing-r .32s ease-in-out infinite alternate;}
    /* 날갯짓 중에는 몸을 정지 프레임으로 바꾼다 — 몸이 따로 움직이면 날개가 붙어 보이지 않는다. */
    .owl-still{display:none;position:absolute;top:0;left:0;width:56px;height:56px;z-index:2;}
    .owl-wrap.moving .owl-still{display:block;}
    .owl-wrap.moving .owl-fly{display:none;}
    .owl-wrap.moving .owl-bubble{animation:owl-bubble-fly 1s ease-in-out infinite;}
    /* 방향 삼각형 — 부엉이 몸 중심(28,28)을 축으로 휴대폰이 향한 방위만큼 돌아, 부엉이 주위를 돈다.
       길안내처럼 방향을 봐야 하는 화면만 켠다(홈은 끈다). 흰 테두리로 밝은 지도에서도 읽히게.
       나침반 값은 뚝뚝 끊겨 오므로 각도를 부드럽게 따라가게 한다(그냥 두면 딱딱 꺾인다). */
    .owl-dir{position:absolute;left:50%;top:28px;width:0;height:0;transform-origin:0 0;
      transition:transform .5s ease-out;}
    .owl-dir-arrow{position:absolute;left:-8px;top:-38px;width:0;height:0;
      border-left:8px solid transparent;border-right:8px solid transparent;border-bottom:13px solid rgba(255,255,255,.92);
      filter:drop-shadow(0 1px 2px rgba(15,23,42,.35));}
    .owl-dir-arrow:after{content:"";position:absolute;left:-5px;top:3px;width:0;height:0;
      border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:8px solid #10b981;}
    /* 지도가 돌아도 부엉이와 말풍선은 서 있어야 읽힌다 — 지도 회전만큼 되돌린다.
       방향 삼각형은 여기 들어가지 않는다(지도와 함께 돌아야 가리키는 곳이 맞다). */
    .owl-body{position:absolute;inset:0;transform-origin:50% 45%;transition:transform .6s ease-out;}
    /* 경로 진행 방향 화살표 — 선 위에 띄엄띄엄 놓아 어느 쪽으로 가는지 한눈에 보이게 한다. */
    /* 폭(좌우 3px+3px = 6px)이 선 두께(8px)보다 좁아야 선 밖으로 삐져나오지 않는다.
       같은 이유로 그림자도 넣지 않는다 — 선 밖으로 번진다. */
    .path-arrow{width:0;height:0;border-left:3px solid transparent;border-right:3px solid transparent;
      border-bottom:7px solid #ffffff;}
    /* 부엉이 말풍선 — 화면이 주는 한 줄 안내를 부엉이 머리 위에 붙인다. */
    .owl-bubble{position:absolute;left:50%;bottom:calc(100% + 10px);transform:translateX(-50%);width:max-content;max-width:230px;
      animation:owl-bubble-float 2.2s ease-in-out infinite;
      padding:9px 12px;background:rgba(15,23,42,.95);border:1px solid rgba(16,185,129,.5);border-radius:14px;
      box-shadow:0 6px 16px rgba(0,0,0,.35);color:#f8fafc;font-size:12px;line-height:1.45;text-align:center;}
    .owl-bubble b{display:block;font-size:13px;font-weight:800;margin-bottom:2px;}
    .owl-bubble:after{content:"";position:absolute;left:50%;top:100%;width:0;height:0;margin-left:-6px;
      border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid rgba(16,185,129,.5);}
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
    <button id="poi-close" type="button" aria-label="정보 닫기">×</button>
  </div>
  <script src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=${jsKey}&autoload=false" onerror="window.__sdkLoadFailed = true"></script>
  <script>
    var map = null;
    var overlays = [];
    var line = null;
    var selectedMarkerKey = null;
    // 첫 위치가 오기 전에는 없다.
    var meOverlay = null;
    var meEl = null;
    // 화면에 실제로 적용한 각도 — 359° 에서 1° 로 갈 때 뒤로 한 바퀴 돌지 않게 이어서 센다.
    var directionDeg = 0;
    // 지도를 돌린 각도 — 부엉이를 같은 만큼 되돌려 세운다.
    var mapHeadingDeg = 0;
    // 이보다 가까우면 점선을 그리지 않는다(선이 겹쳐 지저분해진다).
    var LINK_MIN_M = 8;
    // 화살표 간격과 상한 — 촘촘할수록 방향이 잘 읽히지만, 긴 경로에서 수백 개가 되면 지도가 느려진다.
    var PATH_ARROW_GAP_M = 55;
    var MAX_PATH_ARROWS = 90;
    var showsDirection = false;
    // 지도 준비 전에 도착한 최신 payload — SDK 로드보다 경로 응답이 빠른 레이스에서 갱신이 유실되지 않게 보관한다.
    var pendingPayload = null;
    var BORDER = ${JSON.stringify(MARKER_BORDER)};
    var GLYPH = ${JSON.stringify(MARKER_GLYPH)};
    var LABEL = ${JSON.stringify(MARKER_LABEL)};
    var HINT = ${JSON.stringify(MARKER_HINT)};
    var SEARCHABLE = ${JSON.stringify(MARKER_SEARCHABLE)};

    /**
      * 지도 레이어를 화면 대각선 크기의 정사각형으로 줄인다(CSS 기본값 150vmax 보다 작다).
      * 화면 크기를 아직 모르는 시점(레이아웃 전)에는 손대지 않는다 — 0 을 넣으면 지도가 사라진다.
      */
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
    // 처음엔 화면 크기를 모를 수 있다 — 알게 되는 순간(첫 레이아웃·화면 회전) 다시 잰다.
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
      return marker.type !== 'start' && marker.type !== 'end' && marker.type !== 'me';
    }

    // 출발·도착은 라벨 말풍선 핀 — 글자 배지 + 꼬리선 + 지점 점. 점 중심이 좌표에 오게 앵커한다.
    function labelPin(text, bg) {
      return '<div style="transform:translate(-50%,calc(-100% + 6px));display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 2px 4px rgba(0,0,0,.45))">'
        + '<div style="background:' + bg + ';color:#fff;font-size:12px;font-weight:800;letter-spacing:.04em;padding:4px 11px;border-radius:9999px;white-space:nowrap">' + text + '</div>'
        + '<div style="width:2px;height:7px;background:' + bg + '"></div>'
        + '<div style="width:8px;height:8px;border-radius:9999px;background:#fff;border:2.5px solid ' + bg + '"></div>'
        + '</div>';
    }

    function markerHtml(type, payload) {
      if (type === 'me') {
        // 상태별로 다른 HTML 을 만들지 않는다 — 켜고 끄는 것은 updateMeMarker 가 한다(아래 참조).
        return '<div class="owl-wrap" style="transform:translate(-50%,-72%)">'
          + '<div class="owl-dir"><div class="owl-dir-arrow"></div></div>'
          + '<div class="owl-body">'
          + '<div class="owl-bubble"></div>'
          + '<div class="owl-shadow"></div><div class="owl-wing owl-wing-l"></div><div class="owl-wing owl-wing-r"></div>'
          + '<img class="owl-fly" src="${OWL_MARKER_DATA_URI}" alt="현재 위치"/>'
          + '<img class="owl-still" src="${OWL_STATIC_DATA_URI}" alt=""/>'
          + '</div></div>';
      }
      if (type === 'start') {
        return labelPin('출발', '#10b981');
      }
      if (type === 'end') {
        return labelPin('도착', '#3b82f6');
      }
      var color = BORDER[type] || '#475569';
      var glyph = GLYPH[type];
      if (!glyph) {
        return '<div style="width:18px;height:18px;border-radius:9999px;background:#e2e8f0;border:3px solid ' + color + ';box-shadow:0 1px 4px rgba(0,0,0,.4);transform:translate(-50%,-50%)"></div>';
      }
      return '<div style="display:flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:9999px;background:#475569;border:2px solid ' + color + ';box-shadow:0 1px 4px rgba(0,0,0,.4);transform:translate(-50%,-50%)"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + glyph + '</svg></div>';
    }

    /**
     * 부엉이 마커는 한 번만 만들고 이후에는 위치·상태만 갈아 끼운다 — 다시 만들면 날개 CSS
     * 애니메이션이 0 프레임부터 다시 시작해, 갱신이 잦은 화면에서 날갯짓이 끊겨 보인다.
     */
    function syncMeMarker(marker, payload) {
      if (!meEl) {
        meEl = document.createElement('div');
        meEl.innerHTML = markerHtml('me', payload);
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
      if (payload.moving) {
        wrap.classList.add('moving');
      } else {
        wrap.classList.remove('moving');
      }
      showsDirection = !!payload.showHeading;
      applyOwlDirection();
      keepOwlUpright();
      var bubble = wrap.querySelector('.owl-bubble');
      bubble.style.display = payload.bubbleTitle ? 'block' : 'none';
      if (payload.bubbleTitle) {
        var title = document.createElement('b');
        title.textContent = payload.bubbleTitle;
        bubble.replaceChildren(title, document.createTextNode(payload.bubbleText || ''));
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

    /** 팝업의 전화·지도 링크 — WebView 안에서 열면 지도 문서가 대체되므로 RN 에 넘겨 밖에서 연다. */
    function openLink(url) {
      if (!window.ReactNativeWebView) { return; }
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: '${MapWebViewMessageType.OPEN_LINK}', url: url }));
    }

    /** 이름만으로는 동명 점포가 섞여 지역(주소 앞 두 마디)을 앞에 붙인다. */
    function placeQuery(marker) {
      if (SEARCHABLE.indexOf(marker.type) < 0) { return ''; }
      var name = (marker.name || '').trim();
      if (!name) { return ''; }
      var address = (marker.address || '').trim();
      var region = address ? address.split(' ').slice(0, 2).join(' ') : '';
      return region ? region + ' ' + name : name;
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
      document.getElementById('poi-name').textContent = (marker.name || '').trim() || '관리기관 정보 없음';
      var address = document.getElementById('poi-address');
      address.textContent = marker.address || '';
      address.style.display = marker.address ? 'block' : 'none';
      var purpose = document.getElementById('poi-purpose');
      purpose.textContent = marker.purpose || '';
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
      var phoneNumber = (marker.phone || '').trim();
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

    /** 두 점 사이 거리(m). 도심 보행 거리에서는 등장방형 근사로 충분하다. */
    function metersBetween(a, b) {
      var mPerLat = 111320;
      var mPerLng = mPerLat * Math.cos(a.lat * Math.PI / 180);
      var dx = (b.lng - a.lng) * mPerLng;
      var dy = (b.lat - a.lat) * mPerLat;
      return Math.sqrt(dx * dx + dy * dy);
    }

    /** 화면 위쪽(북)을 0 으로 한 진행 방위(도) — 화살표를 그쪽으로 돌린다. */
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

    /** 점 두 개를 점선으로 잇는다. 붙어 있으면 그리지 않는다 — 선이 겹쳐 지저분해진다. */
    function drawDashedLink(from, to) {
      if (!from || !to || metersBetween(from, to) < LINK_MIN_M) { return; }
      var link = new kakao.maps.Polyline({
        path: [new kakao.maps.LatLng(from.lat, from.lng), new kakao.maps.LatLng(to.lat, to.lng)],
        strokeWeight: 5, strokeColor: '${colors.primary}', strokeOpacity: 0.9, strokeStyle: 'shortdash'
      });
      link.setMap(map);
      overlays.push(link);
    }

    /**
     * 경로선 양 끝과 실제 출발·도착 지점을 잇는다. 경로는 도로 위에서 시작하고 끝나는데 사람과
     * 목적지는 그 옆에 있어서, 잇지 않으면 선이 엉뚱한 데서 시작하고 끝난 것처럼 보인다.
     */
    function drawEndpointLinks(payload) {
      var path = payload.path || [];
      if (path.length === 0) { return; }
      var markers = payload.markers || [];
      var start = findMarker(markers, 'me') || findMarker(markers, 'start');
      drawDashedLink(start, path[0]);
      drawDashedLink(path[path.length - 1], findMarker(markers, 'end'));
    }

    /**
      * 경로 위 일정 간격마다 진행 방향 화살표를 놓는다. 간격은 경로 길이에 맞춘다 —
      * 짧은 길은 촘촘히, 긴 길은 상한에 걸려 앞부분에만 몰리지 않게 전체로 퍼뜨린다.
      */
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

    // 같은 경로를 다시 맞추지 않기 위한 표식 — 위치 갱신 때마다 화면이 튀면 사용자가 지도를 못 본다.
    var lastFitKey = '';
    // 사용자가 지도를 끌면 자동 따라가기를 멈춘다 — 안 그러면 다음 위치 갱신이 지도를 도로 끌어당겨
    // 주변을 볼 수 없다. '현재 위치로 이동'(__centerOn)을 누르면 다시 따라간다.
    var followsUser = true;

    /**
     * 출발지·도착지·경로 전체가 시트 위 보이는 영역에 들어오게 맞춘다(fitBottom 을 준 화면만).
     * #map 은 회전 대비로 사방 20% 씩 넘쳐 있어, 그 넘침만큼을 여백에 더해야 실제 보이는 영역에 맞는다.
     */
    function fitToPath(payload) {
      var path = payload.path || [];
      var ends = (payload.markers || []).filter(function (m) {
        return m.type === 'start' || m.type === 'end' || m.type === 'me';
      });
      var points = path.concat(ends);
      if (!payload.fitBottom || points.length < 2) { return false; }
      // 시트 높이가 바뀌면 다시 맞춘다 — 같은 경로라도 가려지는 영역이 달라진다.
      var key = points.length + ':' + points[0].lat + ',' + points[0].lng
        + ':' + points[points.length - 1].lat + ',' + points[points.length - 1].lng
        + ':' + payload.fitBottom;
      if (key === lastFitKey) { return true; }
      lastFitKey = key;
      var bounds = new kakao.maps.LatLngBounds();
      for (var i = 0; i < points.length; i++) {
        bounds.extend(new kakao.maps.LatLng(points[i].lat, points[i].lng));
      }
      var overflow = mapOverflow();
      var overflowY = overflow.y;
      var overflowX = overflow.x;
      // 마커(출발·도착 말풍선)는 좌표보다 위로 솟아 있어 여백을 조금 더 준다.
      map.setBounds(
        bounds,
        Math.round(overflowY + (payload.fitTop || 0) + 28),
        Math.round(overflowX + 28),
        Math.round(overflowY + payload.fitBottom + 16),
        Math.round(overflowX + 28)
      );
      return true;
    }

    function render(payload) {
      pendingPayload = payload;
      // 팝업 시작 위치는 지도 준비와 무관하게 즉시 반영한다(첫 payload 부터 상단 컨트롤과 안 겹치게).
      if (payload.poiCardTop) {
        document.getElementById('poi-card').style.top = payload.poiCardTop + 'px';
      }
      if (!map) { return; }
      clear();
      if (!fitToPath(payload) && followsUser) {
        var c = payload.center;
        map.setCenter(new kakao.maps.LatLng(c.lat, c.lng));
        map.setLevel(payload.level);
      }

      var selectedMarker = null;
      var hasMe = false;
      (payload.markers || []).forEach(function (m) {
        if (m.type === 'me') {
          hasMe = true;
          syncMeMarker(m, payload);
          return;
        }
        var el = document.createElement('div');
        el.innerHTML = markerHtml(m.type, payload);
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
    window.__zoomBy = function (step) {
      if (!map) { return; }
      // 카카오는 숫자가 작을수록 크게 보인다 — 확대(+1)를 레벨 감소로 옮긴다.
      map.setLevel(map.getLevel() - step, { animate: true });
    };
    window.__setOwlDirection = function (deg) {
      var next = Number.isFinite(deg) ? deg : 0;
      // 지금 각도에서 가까운 쪽으로만 돈다(예: 350° → 10° 는 +20°, -340° 가 아니다).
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
      // SDK 를 못 받아오면 지도를 그릴 수 없다 — 조용히 빈 화면을 두지 않고 RN 에 올려 사용자에게 알린다.
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: '${MapWebViewMessageType.MAP_LOAD_FAILED}' }));
      }
    } else {
      kakao.maps.load(function () {
        sizeMapLayer();
        // 로드 중 __update 가 이미 왔다면 그 최신분을 그린다 — 마운트 시점 __INITIAL__ 로 되돌리지 않는다.
        var start = pendingPayload || window.__INITIAL__ || { center: { lat: 37.5665, lng: 126.978 }, level: 4 };
        map = new kakao.maps.Map(document.getElementById('map'), {
          center: new kakao.maps.LatLng(start.center.lat, start.center.lng), level: start.level || 4
        });
        // 손으로 끌거나 확대/축소하면 그 화면을 유지한다(따라가기 해제).
        kakao.maps.event.addListener(map, 'dragstart', function () { followsUser = false; });
        kakao.maps.event.addListener(map, 'zoom_start', function () { followsUser = false; });
        render(start);
      });
    }
  </script>
</body>
</html>`;
}
